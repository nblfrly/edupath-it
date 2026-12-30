<?php

declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

$email = trim($argv[1] ?? '');
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 190) {
    fwrite(STDERR, "Masukkan alamat email admin yang valid.\n");
    exit(1);
}

try {
    $db = require dirname(__DIR__) . '/config/database.php';
    $password = bin2hex(random_bytes(18));
    $hash = password_hash($password, PASSWORD_DEFAULT);
    $super = ($argv[2] ?? '') === '--super';
    $stmt = $db->prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)');
    $stmt->execute([$super ? 'Super Admin' : 'Admin EduPath', $email, $hash, $super ? 'super_admin' : 'admin']);
} catch (PDOException $e) {
    fwrite(STDERR, ($e->errorInfo[1] ?? null) === 1062
        ? "Email sudah terdaftar. Akun lama tidak diubah.\n"
        : "Gagal membuat admin. Periksa koneksi dan skema database.\n");
    exit(1);
}

echo "Simpan kata sandi ini di pengelola sandi.\n$password\n";
