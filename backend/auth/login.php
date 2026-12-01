<?php
require_once "../config/database.php";

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit();
}

$data = json_decode(file_get_contents("php://input"), true);

$login    = trim((string)($data["login"] ?? $data["username"] ?? $data["email"] ?? ""));
$password = (string)($data["password"] ?? "");

if ($login === "" || $password === "") {
    http_response_code(400);
    echo json_encode([
        "status"  => false,
        "message" => "Username/email dan password wajib diisi."
    ]);
    exit();
}

try {
    $stmt = $conn->prepare("
        SELECT 
            u.ID_USER,
            u.USERNAME,
            u.EMAIL,
            u.PASSWORD,
            p.FULLNAME,
            p.PHOTO
        FROM users u
        LEFT JOIN profile p ON u.ID_USER = p.ID_USER
        WHERE u.USERNAME = :login OR u.EMAIL = :login
        LIMIT 1
    ");
    $stmt->execute([":login" => $login]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$user || !password_verify($password, $user["PASSWORD"])) {
        http_response_code(401);
        echo json_encode([
            "status"  => false,
            "message" => "Username/email atau password salah."
        ]);
        exit();
    }

    echo json_encode([
        "status"  => true,
        "message" => "Login berhasil!",
        "user"    => [
            "ID_USER"  => (int)$user["ID_USER"],
            "USERNAME" => $user["USERNAME"],
            "EMAIL"    => $user["EMAIL"],
            "FULLNAME" => $user["FULLNAME"] ?? "",
            "PHOTO"    => $user["PHOTO"] ?? "",
        ]
    ]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode([
        "status"  => false,
        "message" => "Terjadi kesalahan server: " . $e->getMessage()
    ]);
}