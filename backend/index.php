& "C:\xampp\php\php.exe" -S localhost:8000<?php

require_once __DIR__ . '/config/database.php';

http_response_code(200);

echo json_encode([
    "status" => true,
    "message" => "Workly API is running!",
    "database" => "Connected successfully",
    "data" => [
        "application" => "Workly",
        "version" => "1.0.0",
        "environment" => "development"
    ]
], JSON_PRETTY_PRINT);