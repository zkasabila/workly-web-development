<?php
require_once "../config/database.php";

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit();
}

$data = json_decode(file_get_contents("php://input"), true);
$id_user = $data["id_user"] ?? null;
$id_job  = $data["id_job"] ?? null;

if (!$id_user || !$id_job) {
    http_response_code(400);
    echo json_encode([
        "status"  => false,
        "message" => "Data tidak lengkap."
    ]);
    exit();
}

try {
    // Cek apakah lamaran ditemukan
    $stmtCheck = $conn->prepare("
        SELECT ID_APPLICATION
        FROM APPLICATION
        WHERE ID_USER = :id_user AND ID_JOB = :id_job
        LIMIT 1
    ");
    $stmtCheck->execute([
        ":id_user" => $id_user,
        ":id_job"  => $id_job,
    ]);
    $app = $stmtCheck->fetch(PDO::FETCH_ASSOC);

    if (!$app) {
        echo json_encode([
            "status"  => false,
            "message" => "Lamaran tidak ditemukan."
        ]);
        exit();
    }

    // Hapus pesan terkait lamaran ini jika ada (agar tidak bentrok foreign key)
    $stmtDelMsg = $conn->prepare("
        DELETE FROM MESSAGE WHERE ID_APPLICATION = :id_app
    ");
    $stmtDelMsg->execute([":id_app" => $app["ID_APPLICATION"]]);

    // Hapus data lamaran
    $stmtDel = $conn->prepare("
        DELETE FROM APPLICATION
        WHERE ID_USER = :id_user AND ID_JOB = :id_job
    ");
    $stmtDel->execute([
        ":id_user" => $id_user,
        ":id_job"  => $id_job,
    ]);

    echo json_encode([
        "status"  => true,
        "message" => "Lamaran berhasil dibatalkan."
    ]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode([
        "status"  => false,
        "message" => "Gagal membatalkan lamaran: " . $e->getMessage()
    ]);
}