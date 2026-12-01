<?php
require_once "../config/database.php";

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit();
}

$id_application = $_POST["id_application"] ?? null;
$sender_id      = $_POST["sender_id"] ?? null;
$caption        = trim((string)($_POST["message"] ?? ""));

if (!$id_application || !$sender_id || !isset($_FILES["file"])) {
    http_response_code(400);
    echo json_encode([
        "status"  => false,
        "message" => "Data percakapan atau file tidak lengkap."
    ]);
    exit();
}

$file = $_FILES["file"];

if ($file["error"] !== UPLOAD_ERR_OK) {
    http_response_code(400);
    echo json_encode([
        "status"  => false,
        "message" => "Terjadi kesalahan saat mengunggah file."
    ]);
    exit();
}

// Batas maksimal ukuran file: 5 MB
$maxSize = 5 * 1024 * 1024;
if ($file["size"] > $maxSize) {
    http_response_code(400);
    echo json_encode([
        "status"  => false,
        "message" => "Ukuran file maksimal adalah 5 MB."
    ]);
    exit();
}

$originalName = basename($file["name"]);
$ext = strtolower(pathinfo($originalName, PATHINFO_EXTENSION));
$allowedExts = ["pdf", "doc", "docx", "jpg", "jpeg", "png", "webp"];

if (!in_array($ext, $allowedExts, true)) {
    http_response_code(400);
    echo json_encode([
        "status"  => false,
        "message" => "Format file tidak didukung. Gunakan PDF, DOC, DOCX, JPG, atau PNG."
    ]);
    exit();
}

try {
    // 1. Cari ID pelamar & ID pemilik lowongan untuk menentukan RECEIVER_ID
    $stmtParticipants = $conn->prepare("
        SELECT a.ID_USER AS APPLICANT_ID, c.ID_USER AS OWNER_ID
        FROM APPLICATION a
        JOIN JOB j ON a.ID_JOB = j.ID_JOB
        JOIN COMPANY c ON j.ID_COMPANY = c.ID_COMPANY
        WHERE a.ID_APPLICATION = :id_app
        LIMIT 1
    ");
    $stmtParticipants->execute([":id_app" => $id_application]);
    $participants = $stmtParticipants->fetch(PDO::FETCH_ASSOC);

    if (!$participants) {
        http_response_code(404);
        echo json_encode([
            "status"  => false,
            "message" => "Data percakapan/lamaran tidak ditemukan."
        ]);
        exit();
    }

    $applicantId = (int)$participants["APPLICANT_ID"];
    $ownerId     = (int)$participants["OWNER_ID"];
    $senderInt   = (int)$sender_id;

    if ($senderInt === $applicantId) {
        $receiverId = $ownerId;
    } elseif ($senderInt === $ownerId) {
        $receiverId = $applicantId;
    } else {
        http_response_code(403);
        echo json_encode([
            "status"  => false,
            "message" => "Anda tidak memiliki akses ke percakapan ini."
        ]);
        exit();
    }

    // 2. Simpan file fisik ke folder backend/uploads/messages/
    $uploadDir = dirname(__DIR__) . "/uploads/messages/";
    if (!is_dir($uploadDir)) {
        mkdir($uploadDir, 0777, true);
    }

    $storedName = "msg_" . time() . "_" . bin2hex(random_bytes(4)) . "." . $ext;
    $targetPath = $uploadDir . $storedName;

    if (!move_uploaded_file($file["tmp_name"], $targetPath)) {
        throw new RuntimeException("Gagal memindahkan file ke folder server.");
    }

    $bytes = (int)$file["size"];
    $sizeLabel = $bytes >= 1048576
        ? number_format($bytes / 1048576, 1) . " MB"
        : max(1, (int)round($bytes / 1024)) . " KB";

    $safeOriginalName = str_replace(["|", "[", "]"], "_", $originalName);
    $fileTag = "[FILE:{$storedName}|{$safeOriginalName}|{$sizeLabel}]";
    $fullText = $caption !== "" ? "{$fileTag}\n{$caption}" : $fileTag;

    // 3. Deteksi kolom tabel MESSAGE dan masukkan SENDER_ID beserta RECEIVER_ID
    $colsRaw = $conn->query("SHOW COLUMNS FROM MESSAGE")->fetchAll(PDO::FETCH_COLUMN);
    $colsMap = [];
    foreach ($colsRaw as $c) {
        $colsMap[strtoupper($c)] = $c;
    }

    $appCol      = $colsMap["ID_APPLICATION"] ?? "ID_APPLICATION";
    $senderCol   = $colsMap["SENDER_ID"] ?? ($colsMap["ID_SENDER"] ?? "SENDER_ID");
    $receiverCol = $colsMap["RECEIVER_ID"] ?? ($colsMap["ID_RECEIVER"] ?? null);
    $textCol     = $colsMap["MESSAGE_TEXT"] ?? ($colsMap["MESSAGE"] ?? ($colsMap["CONTENT"] ?? "MESSAGE_TEXT"));
    $timeCol     = $colsMap["CREATED_AT"] ?? ($colsMap["SENT_AT"] ?? null);

    $insertCols   = [$appCol, $senderCol];
    $insertValues = [":id_app", ":sender_id"];
    $params       = [
        ":id_app"    => $id_application,
        ":sender_id" => $senderInt,
    ];

    if ($receiverCol) {
        $insertCols[]   = $receiverCol;
        $insertValues[] = ":receiver_id";
        $params[":receiver_id"] = $receiverId;
    }

    $insertCols[]   = $textCol;
    $insertValues[] = ":msg_text";
    $params[":msg_text"] = $fullText;

    if ($timeCol) {
        $insertCols[]   = $timeCol;
        $insertValues[] = "NOW()";
    }

    $sql = "INSERT INTO MESSAGE (" . implode(", ", $insertCols) . ") VALUES (" . implode(", ", $insertValues) . ")";
    $stmt = $conn->prepare($sql);
    $stmt->execute($params);

    $newId = (int)$conn->lastInsertId();

    echo json_encode([
        "status"  => true,
        "message" => [
            "id"     => $newId,
            "text"   => $fullText,
            "time"   => date("H:i"),
            "isMine" => true,
        ],
    ]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode([
        "status"  => false,
        "message" => "Gagal mengirim file: " . $e->getMessage(),
    ]);
}