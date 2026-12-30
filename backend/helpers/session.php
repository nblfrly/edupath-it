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
        'cookie_path' => '/',
    ])) {
        throw new RuntimeException('Gagal memulai sesi.');
    }
    $now = time();
    if ($now - ($_SESSION['last_seen'] ?? $now) >= 1800 || $now - ($_SESSION['started'] ?? $now) >= 43200) {
        $_SESSION = [];
        session_regenerate_id(true);
    }
    $_SESSION['started'] ??= $now;
    $_SESSION['last_seen'] = $now;
}

function sessionUser(): ?array
{
    $id = $_SESSION['user']['id'] ?? null;
    if (!$id) {
        return null;
    }
    $user = query('SELECT id, name, role, role_version FROM users WHERE id = ?', [$id])->fetch();
    if (!$user || ($_SESSION['role_version'] ?? 0) !== $user['role_version']) {
        $_SESSION = [];
        return null;
    }
    unset($user['role_version']);
    return $user;
}

function requireUser(?string $role = null): array
{
    startSession();
    $user = sessionUser();
    if (!isset($user['id'], $user['role'])) {
        fail(401, 'UNAUTHENTICATED', 'Silakan masuk terlebih dahulu.');
    }

    if ($role === 'admin' && $user['role'] === 'super_admin') {
        return $user;
    }
    if ($role !== null && $user['role'] !== $role) {
        fail(403, 'FORBIDDEN', 'Akses ditolak.');
    }

    return $user;
}
