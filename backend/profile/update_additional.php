<?php
require_once "../config/database.php";

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit();
}

$data = json_decode(file_get_contents("php://input"), true);

$id_user    = $data["id_user"] ?? null;
$about_me   = trim((string)($data["about_me"] ?? ""));
$experience = trim((string)($data["experience"] ?? ""));
$skills     = is_array($data["skills"] ?? null) ? $data["skills"] : [];

if (!$id_user) {
    http_response_code(400);
    echo json_encode([
        "status"  => false,
        "message" => "ID User tidak ditemukan."
    ]);
    exit();
}

try {
    $conn->beginTransaction();

    // 1. Cek apakah baris PROFILE untuk ID_USER ini sudah ada
    $stmtCheck = $conn->prepare("
        SELECT ID_PROFILE
        FROM profile
        WHERE ID_USER = :id_user
        LIMIT 1
    ");
    $stmtCheck->execute([":id_user" => $id_user]);
    $idProfile = $stmtCheck->fetchColumn();

    if ($idProfile) {
        $stmtUpd = $conn->prepare("
            UPDATE profile
            SET ABOUT = :about, EXPERIENCE = :exp
            WHERE ID_PROFILE = :id_profile
        ");
        $stmtUpd->execute([
            ":about"      => $about_me,
            ":exp"        => $experience,
            ":id_profile" => $idProfile,
        ]);
    } else {
        $stmtIns = $conn->prepare("
            INSERT INTO profile (ID_USER, ABOUT, EXPERIENCE)
            VALUES (:id_user, :about, :exp)
        ");
        $stmtIns->execute([
            ":id_user" => $id_user,
            ":about"   => $about_me,
            ":exp"     => $experience,
        ]);
        $idProfile = (int)$conn->lastInsertId();
    }

    // 2. Hapus relasi lama di tabel profile_skill untuk ID_PROFILE ini
    $stmtDelRel = $conn->prepare("
        DELETE FROM profile_skill
        WHERE ID_PROFILE = :id_profile
    ");
    $stmtDelRel->execute([":id_profile" => $idProfile]);

    // 3. Cek master tabel skill; jika belum ada tambahkan, lalu hubungkan ke profile_skill
    $stmtFindSkill = $conn->prepare("
        SELECT ID_SKILL
        FROM skill
        WHERE LOWER(SKILL_NAME) = LOWER(:name)
        LIMIT 1
    ");
    $stmtInsertSkill = $conn->prepare("
        INSERT INTO skill (SKILL_NAME)
        VALUES (:name)
    ");
    $stmtInsertRel = $conn->prepare("
        INSERT INTO profile_skill (ID_PROFILE, ID_SKILL)
        VALUES (:id_profile, :id_skill)
    ");

    $insertedSkillIds = [];
    foreach ($skills as $rawSkill) {
        $cleanSkill = trim((string)$rawSkill);
        if ($cleanSkill === "") continue;

        $stmtFindSkill->execute([":name" => $cleanSkill]);
        $idSkill = $stmtFindSkill->fetchColumn();

        if (!$idSkill) {
            $stmtInsertSkill->execute([":name" => $cleanSkill]);
            $idSkill = (int)$conn->lastInsertId();
        } else {
            $idSkill = (int)$idSkill;
        }

        if (!in_array($idSkill, $insertedSkillIds, true)) {
            $stmtInsertRel->execute([
                ":id_profile" => $idProfile,
                ":id_skill"   => $idSkill,
            ]);
            $insertedSkillIds[] = $idSkill;
        }
    }

    $conn->commit();

    echo json_encode([
        "status"  => true,
        "message" => "Additional Information berhasil disimpan."
    ]);
} catch (Throwable $e) {
    if ($conn->inTransaction()) {
        $conn->rollBack();
    }
    http_response_code(500);
    echo json_encode([
        "status"  => false,
        "message" => "Gagal menyimpan perubahan: " . $e->getMessage()
    ]);
}