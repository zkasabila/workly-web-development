<?php
require_once "../config/database.php";

header("Content-Type: application/json");

$data   = json_decode(file_get_contents("php://input"), true);
$action = trim($data["action"] ?? "");
$email  = trim($data["email"] ?? "");

if (!$email || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode([
        "status"  => false,
        "message" => "Alamat email tidak valid."
    ]);
    exit();
}

try {
    // Cek apakah email terdaftar di tabel USERS
    $stmtUser = $conn->prepare("SELECT ID_USER, USERNAME, EMAIL FROM USERS WHERE EMAIL = :email LIMIT 1");
    $stmtUser->execute([":email" => $email]);
    $user = $stmtUser->fetch();

    if (!$user) {
        http_response_code(404);
        echo json_encode([
            "status"  => false,
            "message" => "Email tersebut tidak terdaftar di akun Workly manapun."
        ]);
        exit();
    }

    // ACTION 1: Cek email sebelum frontend mengirim kode OTP 6 digit via EmailJS
    if ($action === "check_email") {
        echo json_encode([
            "status"   => true,
            "message"  => "Email ditemukan. Kode OTP siap dikirim.",
            "username" => $user["USERNAME"]
        ]);
        exit();
    }

    // ACTION 2: Simpan password baru setelah OTP berhasil diverifikasi
    if ($action === "reset") {
        $newPassword     = $data["newPassword"] ?? "";
        $confirmPassword = $data["confirmPassword"] ?? "";

        if (strlen($newPassword) < 6) {
            http_response_code(400);
            echo json_encode([
                "status"  => false,
                "message" => "Password baru minimal 6 karakter."
            ]);
            exit();
        }

        if ($newPassword !== $confirmPassword) {
            http_response_code(400);
            echo json_encode([
                "status"  => false,
                "message" => "Konfirmasi password tidak cocok."
            ]);
            exit();
        }

        $hashedPassword = password_hash($newPassword, PASSWORD_DEFAULT);

        $stmtUpdate = $conn->prepare("UPDATE USERS SET PASSWORD = :password WHERE ID_USER = :id_user");
        $stmtUpdate->execute([
            ":password" => $hashedPassword,
            ":id_user"  => $user["ID_USER"]
        ]);

        echo json_encode([
            "status"  => true,
            "message" => "Password berhasil diperbarui."
        ]);
        exit();
    }

    http_response_code(400);
    echo json_encode([
        "status"  => false,
        "message" => "Aksi tidak dikenali."
    ]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode([
        "status"  => false,
        "message" => "Terjadi kesalahan server: " . $e->getMessage()
    ]);
}