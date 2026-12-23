<?php

declare(strict_types=1);

function startSession(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }

    session_name('edupath_session');
    if (!session_start([
        'use_strict_mode' => true,
        'use_only_cookies' => true,
        'cookie_httponly' => true,
        'cookie_secure' => (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
            || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https',
        'cookie_samesite' => 'Lax',
    ])) {
        throw new RuntimeException('Gagal memulai sesi.');
    }
}

function requireUser(?string $role = null): array
{
    startSession();
    $user = $_SESSION['user'] ?? null;
    if (!isset($user['id'], $user['role'])) {
        fail(401, 'UNAUTHENTICATED', 'Silakan masuk terlebih dahulu.');
    }

    if ($role !== null && $user['role'] !== $role) {
        fail(403, 'FORBIDDEN', 'Akses ditolak.');
    }

    return $user;
}
