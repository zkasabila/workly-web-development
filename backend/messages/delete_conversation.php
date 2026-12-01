<?php
require_once "../config/database.php";

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit();
}

$data = json_decode(file_get_contents("php://input"), true);
$id_application = $data["id_application"] ?? null;
$id_user        = $data["id_user"] ?? null;

if (!$id_application || !$id_user) {
    http_response_code(400);
    echo json_encode([
        "status"  => false,
        "message" => "Parameter id_application dan id_user wajib diisi."
    ]);
    exit();
}

try {
    // Pastikan user adalah pelamar ATAU pemilik lowongan pada lamaran ini
    $stmtVerify = $conn->prepare("
        SELECT a.ID_APPLICATION
        FROM APPLICATION a
        JOIN JOB j ON a.ID_JOB = j.ID_JOB
        JOIN COMPANY c ON j.ID_COMPANY = c.ID_COMPANY
        WHERE a.ID_APPLICATION = :id_app
          AND (a.ID_USER = :id_user OR c.ID_USER = :id_user)
        LIMIT 1
    ");
    $stmtVerify->execute([
        ":id_app"  => $id_application,
        ":id_user" => $id_user,
    ]);

    if (!$stmtVerify->fetchColumn()) {
        http_response_code(403);
        echo json_encode([
            "status"  => false,
            "message" => "Akses ditolak."
        ]);
        exit();
    }

    // Hapus seluruh riwayat pesan di ruang obrolan ini (tanpa menghapus data lamaran)
    $stmtDel = $conn->prepare("
        DELETE FROM MESSAGE WHERE ID_APPLICATION = :id_app
    ");
    $stmtDel->execute([":id_app" => $id_application]);

    echo json_encode([
        "status"  => true,
        "message" => "Riwayat percakapan berhasil dihapus."
    ]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode([
        "status"  => false,
        "message" => "Gagal menghapus percakapan: " . $e->getMessage()
    ]);
}