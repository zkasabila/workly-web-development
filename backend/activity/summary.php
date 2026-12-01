<?php
require_once "../config/database.php";

$id_user = $_GET["id_user"] ?? null;

if (!$id_user) {
    http_response_code(400);
    echo json_encode([
        "status"  => false,
        "message" => "Parameter id_user diperlukan."
    ]);
    exit();
}

try {
    // 1. Jumlah lamaran yang dikirim user
    $stmtApps = $conn->prepare("
        SELECT COUNT(*) FROM APPLICATION WHERE ID_USER = :id_user
    ");
    $stmtApps->execute([":id_user" => $id_user]);
    $applicationsCount = (int)$stmtApps->fetchColumn();

    // 2. Jumlah lowongan yang disimpan user
    $savedJobsCount = 0;
    try {
        $stmtSaved = $conn->prepare("
            SELECT COUNT(*) FROM SAVED_JOB WHERE ID_USER = :id_user
        ");
        $stmtSaved->execute([":id_user" => $id_user]);
        $savedJobsCount = (int)$stmtSaved->fetchColumn();
    } catch (Throwable $ignore) {
        $savedJobsCount = 0;
    }

    // 3. Jumlah lowongan yang diposting oleh perusahaan milik user
    $stmtPosted = $conn->prepare("
        SELECT COUNT(*)
        FROM JOB j
        JOIN COMPANY c ON j.ID_COMPANY = c.ID_COMPANY
        WHERE c.ID_USER = :id_user
    ");
    $stmtPosted->execute([":id_user" => $id_user]);
    $jobPostedCount = (int)$stmtPosted->fetchColumn();

    echo json_encode([
        "status"  => true,
        "summary" => [
            "applications" => $applicationsCount,
            "savedJobs"    => $savedJobsCount,
            "jobPosted"    => $jobPostedCount,
        ],
    ]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode([
        "status"  => false,
        "message" => "Gagal memuat ringkasan aktivitas: " . $e->getMessage(),
    ]);
}