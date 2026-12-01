<?php
require_once "../config/database.php";

$data = json_decode(file_get_contents("php://input"), true);

$id_job      = $data["id_job"] ?? null;
$id_user     = $data["id_user"] ?? null;
$title       = trim($data["title"] ?? "");
$company     = trim($data["company"] ?? "");
$location    = trim($data["location"] ?? "");
$type        = trim($data["type"] ?? "");
$salary      = trim($data["salary"] ?? "");
$experience  = trim($data["experience"] ?? "");
$deadline    = trim($data["deadline"] ?? "");
$status      = trim($data["status"] ?? "Active");
$description = trim($data["description"] ?? "");

$responsibilities = is_array($data["responsibilities"] ?? null)
    ? array_values(array_filter(array_map("trim", $data["responsibilities"])))
    : [];

$skills = is_array($data["skills"] ?? null)
    ? array_values(array_filter(array_map("trim", $data["skills"])))
    : [];

if (!$id_job || !$id_user || $title === "") {
    http_response_code(400);
    echo json_encode([
        "status"  => false,
        "message" => "ID lowongan, user, dan judul pekerjaan wajib diisi."
    ]);
    exit();
}

try {
    // 1. Pastikan lowongan benar-benar milik user yang sedang login
    $stmtCheck = $conn->prepare("
        SELECT j.*, c.ID_COMPANY
        FROM JOB j
        JOIN COMPANY c ON j.ID_COMPANY = c.ID_COMPANY
        WHERE j.ID_JOB = :id_job AND c.ID_USER = :id_user
        LIMIT 1
    ");
    $stmtCheck->execute([
        ":id_job"  => $id_job,
        ":id_user" => $id_user,
    ]);
    $existingJob = $stmtCheck->fetch(PDO::FETCH_ASSOC);

    if (!$existingJob) {
        http_response_code(403);
        echo json_encode([
            "status"  => false,
            "message" => "Lowongan tidak ditemukan atau Anda tidak memiliki akses."
        ]);
        exit();
    }

    // 2. Update nama perusahaan jika diubah
    if ($company !== "" && !empty($existingJob["ID_COMPANY"])) {
        $stmtComp = $conn->prepare("
            UPDATE COMPANY SET COMPANY_NAME = :company WHERE ID_COMPANY = :id_company
        ");
        $stmtComp->execute([
            ":company"    => $company,
            ":id_company" => $existingJob["ID_COMPANY"],
        ]);
    }

    // 3. Deteksi kolom yang tersedia pada tabel JOB secara otomatis
    $jobColsRaw = $conn->query("SHOW COLUMNS FROM JOB")->fetchAll(PDO::FETCH_COLUMN);
    $jobColsMap = [];
    foreach ($jobColsRaw as $col) {
        $jobColsMap[strtoupper($col)] = $col;
    }

    $updates = [];
    $params  = [":id_job" => $id_job];

    $setIfExists = function ($candidates, $paramKey, $value) use ($jobColsMap, &$updates, &$params) {
        foreach ($candidates as $cand) {
            if (isset($jobColsMap[$cand])) {
                $colName = $jobColsMap[$cand];
                $updates[] = "$colName = $paramKey";
                $params[$paramKey] = $value;
                return $colName;
            }
        }
        return null;
    };

    $setIfExists(["JOB_TITLE", "TITLE"], ":title", $title);
    $setIfExists(["LOCATION", "JOB_LOCATION"], ":location", $location);
    $setIfExists(["JOB_TYPE", "TYPE", "EMPLOYMENT_TYPE"], ":type", $type);
    $setIfExists(["SALARY", "JOB_SALARY"], ":salary", $salary);
    $setIfExists(["EXPERIENCE", "EXPERIENCE_LEVEL"], ":experience", $experience);
    $setIfExists(["DESCRIPTION", "JOB_DESCRIPTION"], ":description", $description);
    $setIfExists(["JOB_STATUS", "STATUS"], ":status", $status);

    if (isset($jobColsMap["DEADLINE"]) || isset($jobColsMap["APPLICATION_DEADLINE"])) {
        $setIfExists(
            ["DEADLINE", "APPLICATION_DEADLINE"],
            ":deadline",
            $deadline !== "" ? $deadline : null
        );
    }

    // Jika tabel JOB punya kolom SALARY_MIN / SALARY_MAX, ikut perbarui angkanya
    if (isset($jobColsMap["SALARY_MIN"]) && isset($jobColsMap["SALARY_MAX"]) && $salary !== "") {
        preg_match_all('/\d[\d.]*/', $salary, $numMatches);
        if (!empty($numMatches[0])) {
            $minVal = (int)str_replace(".", "", $numMatches[0][0]);
            $maxVal = isset($numMatches[0][1])
                ? (int)str_replace(".", "", $numMatches[0][1])
                : $minVal;
            $updates[] = $jobColsMap["SALARY_MIN"] . " = :sal_min";
            $updates[] = $jobColsMap["SALARY_MAX"] . " = :sal_max";
            $params[":sal_min"] = $minVal;
            $params[":sal_max"] = $maxVal;
        }
    }

    // Simpan RESPONSIBILITIES ke kolom tabel JOB jika ada
    if (isset($jobColsMap["RESPONSIBILITIES"])) {
        $colResp = $jobColsMap["RESPONSIBILITIES"];
        $oldResp = trim((string)($existingJob[$colResp] ?? ""));
        $respFormatted = (str_starts_with($oldResp, "["))
            ? json_encode($responsibilities, JSON_UNESCAPED_UNICODE)
            : implode("\n", $responsibilities);
        $updates[] = "$colResp = :responsibilities";
        $params[":responsibilities"] = $respFormatted;
    }

    // Simpan SKILLS ke kolom tabel JOB jika ada
    if (isset($jobColsMap["SKILLS"])) {
        $colSkills = $jobColsMap["SKILLS"];
        $oldSkills = trim((string)($existingJob[$colSkills] ?? ""));
        $skillsFormatted = (str_starts_with($oldSkills, "["))
            ? json_encode($skills, JSON_UNESCAPED_UNICODE)
            : implode(", ", $skills);
        $updates[] = "$colSkills = :skills";
        $params[":skills"] = $skillsFormatted;
    }

    if (!empty($updates)) {
        $sql = "UPDATE JOB SET " . implode(", ", $updates) . " WHERE ID_JOB = :id_job";
        $stmtUpd = $conn->prepare($sql);
        $stmtUpd->execute($params);
    }

    // 4. Jika database memakai tabel relasi JOB_RESPONSIBILITY / JOB_SKILL, ikut perbarui
    $tablesRaw = $conn->query("SHOW TABLES")->fetchAll(PDO::FETCH_COLUMN);
    $tablesMap = [];
    foreach ($tablesRaw as $tbl) {
        $tablesMap[strtoupper($tbl)] = $tbl;
    }

    if (isset($tablesMap["JOB_RESPONSIBILITY"])) {
        $tblResp = $tablesMap["JOB_RESPONSIBILITY"];
        $respCols = $conn->query("SHOW COLUMNS FROM $tblResp")->fetchAll(PDO::FETCH_COLUMN);
        $textCol = null;
        foreach ($respCols as $rc) {
            if (in_array(strtoupper($rc), ["RESPONSIBILITY", "RESPONSIBILITY_TEXT", "DESCRIPTION", "NAME"])) {
                $textCol = $rc;
                break;
            }
        }
        if ($textCol) {
            $conn->prepare("DELETE FROM $tblResp WHERE ID_JOB = :id_job")->execute([":id_job" => $id_job]);
            $insResp = $conn->prepare("INSERT INTO $tblResp (ID_JOB, $textCol) VALUES (:id_job, :val)");
            foreach ($responsibilities as $r) {
                $insResp->execute([":id_job" => $id_job, ":val" => $r]);
            }
        }
    }

    if (isset($tablesMap["JOB_SKILL"])) {
        $tblSkill = $tablesMap["JOB_SKILL"];
        $skillCols = $conn->query("SHOW COLUMNS FROM $tblSkill")->fetchAll(PDO::FETCH_COLUMN);
        $skillColsUpper = array_map("strtoupper", $skillCols);

        $conn->prepare("DELETE FROM $tblSkill WHERE ID_JOB = :id_job")->execute([":id_job" => $id_job]);

        if (in_array("SKILL_NAME", $skillColsUpper) || in_array("NAME", $skillColsUpper)) {
            $sCol = in_array("SKILL_NAME", $skillColsUpper) ? "SKILL_NAME" : "NAME";
            $insSkill = $conn->prepare("INSERT INTO $tblSkill (ID_JOB, $sCol) VALUES (:id_job, :val)");
            foreach ($skills as $s) {
                $insSkill->execute([":id_job" => $id_job, ":val" => $s]);
            }
        } elseif (in_array("ID_SKILL", $skillColsUpper) && isset($tablesMap["SKILL"])) {
            $tblMasterSkill = $tablesMap["SKILL"];
            $stmtFindSkill = $conn->prepare("SELECT ID_SKILL FROM $tblMasterSkill WHERE LOWER(SKILL_NAME) = LOWER(:name) LIMIT 1");
            $stmtNewSkill  = $conn->prepare("INSERT INTO $tblMasterSkill (SKILL_NAME) VALUES (:name)");
            $stmtLinkSkill = $conn->prepare("INSERT INTO $tblSkill (ID_JOB, ID_SKILL) VALUES (:id_job, :id_skill)");

            foreach ($skills as $s) {
                $stmtFindSkill->execute([":name" => $s]);
                $foundId = $stmtFindSkill->fetchColumn();
                if (!$foundId) {
                    $stmtNewSkill->execute([":name" => $s]);
                    $foundId = $conn->lastInsertId();
                }
                $stmtLinkSkill->execute([":id_job" => $id_job, ":id_skill" => $foundId]);
            }
        }
    }

    echo json_encode([
        "status"  => true,
        "message" => "Lowongan berhasil diperbarui."
    ]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode([
        "status"  => false,
        "message" => "Gagal memperbarui lowongan: " . $e->getMessage()
    ]);
}