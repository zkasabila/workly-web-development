<?php
require_once "../config/database.php";

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit();
}

$data = json_decode(file_get_contents("php://input"), true);
$id_message = $data["id_message"] ?? null;
$id_user    = $data["id_user"] ?? null;

if (!$id_message || !$id_user) {
    http_response_code(400);
    echo json_encode([
        "status"  => false,
        "message" => "Parameter id_message dan id_user wajib diisi."
    ]);
    exit();
}

try {
    // Deteksi nama kolom ID, SENDER, dan TEXT di tabel MESSAGE
    $colsRaw = $conn->query("SHOW COLUMNS FROM MESSAGE")->fetchAll(PDO::FETCH_COLUMN);
    $colsMap = [];
    foreach ($colsRaw as $c) {
        $colsMap[strtoupper($c)] = $c;
    }

    $idCol     = $colsMap["ID_MESSAGE"] ?? ($colsMap["ID"] ?? "ID_MESSAGE");
    $senderCol = $colsMap["SENDER_ID"] ?? ($colsMap["ID_USER"] ?? ($colsMap["ID_SENDER"] ?? "SENDER_ID"));
    $textCol   = $colsMap["MESSAGE_TEXT"] ?? ($colsMap["MESSAGE"] ?? ($colsMap["CONTENT"] ?? "MESSAGE_TEXT"));

    // Pastikan hanya pengirim pesan yang bisa menghapus pesannya sendiri & ambil isi pesannya
    $stmtCheck = $conn->prepare("
        SELECT $textCol FROM MESSAGE
        WHERE $idCol = :id_msg AND $senderCol = :id_user
        LIMIT 1
    ");
    $stmtCheck->execute([
        ":id_msg"  => $id_message,
        ":id_user" => $id_user,
    ]);

    $rawText = $stmtCheck->fetchColumn();

    if ($rawText === false) {
        http_response_code(403);
        echo json_encode([
            "status"  => false,
            "message" => "Pesan tidak ditemukan atau Anda tidak berhak menghapus pesan ini."
        ]);
        exit();
    }

    // Hapus file fisik di folder uploads/messages jika pesan mengandung lampiran file
    if (preg_match('/^\[FILE:([^|\]]+)\|/', (string)$rawText, $m)) {
        $filePath = dirname(__DIR__) . "/uploads/messages/" . basename($m[1]);
        if (is_file($filePath)) {
            @unlink($filePath);
        }
    }

    // Hapus baris pesan dari database
    $stmtDel = $conn->prepare("DELETE FROM MESSAGE WHERE $idCol = :id_msg");
    $stmtDel->execute([":id_msg" => $id_message]);

    echo json_encode([
        "status"  => true,
        "message" => "Pesan berhasil dihapus."
    ]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode([
        "status"  => false,
        "message" => "Gagal menghapus pesan: " . $e->getMessage()
    ]);
}