<?php
require_once "../config/database.php";

$id_user = $_GET["id_user"] ?? null;

try {
    // Deteksi kolom yang tersedia pada tabel JOB
    $jobColsRaw = $conn->query("SHOW COLUMNS FROM JOB")->fetchAll(PDO::FETCH_COLUMN);
    $jobColsMap = [];
    foreach ($jobColsRaw as $col) {
        $jobColsMap[strtoupper($col)] = $col;
    }

    $statusCol = $jobColsMap["JOB_STATUS"] ?? ($jobColsMap["STATUS"] ?? null);

    $whereClauses = [];
    $params = [];

    // Hanya ambil lowongan yang diposting oleh ORANG LAIN
    if ($id_user) {
        $whereClauses[] = "c.ID_USER != :id_user";
        $params[":id_user"] = $id_user;
    }

    // Hanya ambil lowongan yang masih Active
    if ($statusCol) {
        $whereClauses[] = "UPPER(COALESCE(j.$statusCol, 'ACTIVE')) = 'ACTIVE'";
    }

    $whereSql = !empty($whereClauses) ? "WHERE " . implode(" AND ", $whereClauses) : "";

    $stmt = $conn->prepare("
        SELECT j.*, c.COMPANY_NAME, c.ID_USER AS OWNER_ID
        FROM JOB j
        JOIN COMPANY c ON j.ID_COMPANY = c.ID_COMPANY
        $whereSql
        ORDER BY j.ID_JOB DESC
        LIMIT 3
    ");
    $stmt->execute($params);
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Cek tabel skill jika ada
    $tablesRaw = $conn->query("SHOW TABLES")->fetchAll(PDO::FETCH_COLUMN);
    $tablesMap = [];
    foreach ($tablesRaw as $tbl) {
        $tablesMap[strtoupper($tbl)] = $tbl;
    }

    $opportunities = [];

    foreach ($rows as $row) {
        $jobId = $row["ID_JOB"];

        // Ambil nilai kolom secara fleksibel
        $title = $row[$jobColsMap["JOB_TITLE"] ?? "JOB_TITLE"]
            ?? ($row[$jobColsMap["TITLE"] ?? "TITLE"] ?? "Untitled Job");

        $companyName = $row["COMPANY_NAME"] ?? "";

        $location = $row[$jobColsMap["LOCATION"] ?? "LOCATION"]
            ?? ($row[$jobColsMap["JOB_LOCATION"] ?? "JOB_LOCATION"] ?? "");

        $jobType = $row[$jobColsMap["JOB_TYPE"] ?? "JOB_TYPE"]
            ?? ($row[$jobColsMap["TYPE"] ?? "TYPE"] ?? "");

        $typeParts = array_filter([trim((string)$location), trim((string)$jobType)]);
        $typeLabel = !empty($typeParts) ? implode(" · ", $typeParts) : "Full-time";

        // Format gaji
        $salary = "";
        if (isset($jobColsMap["SALARY"]) && !empty($row[$jobColsMap["SALARY"]])) {
            $salary = trim((string)$row[$jobColsMap["SALARY"]]);
        } elseif (isset($jobColsMap["SALARY_MIN"]) && !empty($row[$jobColsMap["SALARY_MIN"]])) {
            $min = number_format((float)$row[$jobColsMap["SALARY_MIN"]], 0, ",", ".");
            $maxVal = (float)($row[$jobColsMap["SALARY_MAX"] ?? ""] ?? 0);
            $salary = $maxVal > 0
                ? "Rp" . $min . " - " . number_format($maxVal, 0, ",", ".")
                : "Rp" . $min;
        } else {
            $salary = "Negotiable";
        }

        // Ambil skills untuk dijadikan hashtags
        $skillsList = [];
        if (isset($jobColsMap["SKILLS"]) && !empty($row[$jobColsMap["SKILLS"]])) {
            $rawSkills = trim((string)$row[$jobColsMap["SKILLS"]]);
            if (str_starts_with($rawSkills, "[")) {
                $decoded = json_decode($rawSkills, true);
                if (is_array($decoded)) $skillsList = $decoded;
            } else {
                $skillsList = array_map("trim", explode(",", $rawSkills));
            }
        } elseif (isset($tablesMap["JOB_SKILL"])) {
            try {
                $tblSkill = $tablesMap["JOB_SKILL"];
                $skillCols = array_map(
                    "strtoupper",
                    $conn->query("SHOW COLUMNS FROM $tblSkill")->fetchAll(PDO::FETCH_COLUMN)
                );

                if (in_array("SKILL_NAME", $skillCols) || in_array("NAME", $skillCols)) {
                    $colName = in_array("SKILL_NAME", $skillCols) ? "SKILL_NAME" : "NAME";
                    $sStmt = $conn->prepare("SELECT $colName FROM $tblSkill WHERE ID_JOB = :id_job LIMIT 3");
                    $sStmt->execute([":id_job" => $jobId]);
                    $skillsList = $sStmt->fetchAll(PDO::FETCH_COLUMN);
                } elseif (in_array("ID_SKILL", $skillCols) && isset($tablesMap["SKILL"])) {
                    $tblMaster = $tablesMap["SKILL"];
                    $sStmt = $conn->prepare("
                        SELECT s.SKILL_NAME
                        FROM $tblSkill js
                        JOIN $tblMaster s ON js.ID_SKILL = s.ID_SKILL
                        WHERE js.ID_JOB = :id_job
                        LIMIT 3
                    ");
                    $sStmt->execute([":id_job" => $jobId]);
                    $skillsList = $sStmt->fetchAll(PDO::FETCH_COLUMN);
                }
            } catch (Throwable $ignore) {
                $skillsList = [];
            }
        }

        $skillsList = array_values(array_filter(array_map("trim", $skillsList)));
        if (!empty($skillsList)) {
            $hashtags = implode(
                " ",
                array_map(fn($s) => "#" . preg_replace('/\s+/', '', $s), array_slice($skillsList, 0, 3))
            );
        } else {
            $hashtags = "#" . preg_replace('/\s+/', '', $jobType ?: "Workly") . " #Career";
        }

        // Gambar cover job jika ada di database
        $coverImage = null;
        foreach (["JOB_IMAGE", "IMAGE", "COVER_IMAGE", "BANNER"] as $imgCand) {
            if (isset($jobColsMap[$imgCand]) && !empty($row[$jobColsMap[$imgCand]])) {
                $coverImage = $row[$jobColsMap[$imgCand]];
                break;
            }
        }

        $opportunities[] = [
            "id"       => (int)$jobId,
            "title"    => $companyName ? "$title — $companyName" : $title,
            "type"     => $typeLabel,
            "salary"   => $salary,
            "hashtags" => $hashtags,
            "image"    => $coverImage,
        ];
    }

    echo json_encode([
        "status"        => true,
        "opportunities" => $opportunities,
    ]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode([
        "status"  => false,
        "message" => "Gagal memuat opportunities: " . $e->getMessage(),
    ]);
}