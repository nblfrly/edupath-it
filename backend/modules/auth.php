<?php

declare(strict_types=1);

function profile(): ?array
{
    if (!isset($_COOKIE['edupath_session']) && session_status() !== PHP_SESSION_ACTIVE) {
        return null;
    }
    startSession();
    $id = $_SESSION['user']['id'] ?? null;
    if (!$id) {
        return null;
    }

    $user = sessionUser();
    if (!$user) {
        unset($_SESSION['user']);
        return null;
    }

    $_SESSION['user'] = $user;
    $user['progress'] = query(
        'SELECT u.pathway_id, u.status, a.skill_id, a.updated_at
         FROM user_pathways u LEFT JOIN pathway_activity a ON a.enrollment_id = u.id
         WHERE u.user_id = ? ORDER BY COALESCE(a.updated_at, u.started_at) DESC, u.id DESC',
        [$id]
    )->fetchAll();
    $user['completed'] = query(
        'SELECT p.pathway_skill_id FROM user_pathway_skill_progress p
         JOIN user_pathways u ON u.id = p.user_pathway_id WHERE u.user_id = ? AND p.is_completed',
        [$id]
    )->fetchAll(PDO::FETCH_COLUMN);
    $user['hasPathway'] = count($user['progress']) > 0;
    return $user;
}

function verifyAccountPassword(array $user, mixed $password): bool
{
    $id = $user['id'];
    $now = time();
    $cutoff = $now - 600;
    $db = database();
    $db->beginTransaction();
    query('INSERT INTO auth_limits (user_id, started_at, attempts) VALUES (?, ?, 1)
        ON DUPLICATE KEY UPDATE attempts = IF(started_at <= ?, 1, attempts + 1),
        started_at = IF(started_at <= ?, ?, started_at)', [$id, $now, $cutoff, $cutoff, $now]);
    $limit = query('SELECT attempts, started_at FROM auth_limits WHERE user_id=?', [$id])->fetch();
    if ($limit['attempts'] > 5) {
        $db->rollBack();
        $seconds = $limit['started_at'] + 600 - $now;
        header("Retry-After: $seconds");
        $minutes = ceil($seconds / 60);
        fail(429, 'AUTH_LIMIT', "Terlalu banyak percobaan. Coba lagi dalam $minutes menit.");
    }
    $db->commit();

    if (!is_string($password) || strlen($password) > 72 || str_contains($password, "\0")
        || !password_verify($password, $user['password_hash'] ?? '')) {
        return false;
    }
    query('DELETE FROM auth_limits WHERE user_id=?', [$id]);
    return true;
}

function validateNewPassword(mixed $password): void
{
    if (!is_string($password) || strlen($password) > 72 || mb_strlen($password) < 15 || str_contains($password, "\0")) {
        fail(422, 'WEAK_PASSWORD', 'Gunakan minimal 15 karakter dan maksimal 72 byte.');
    }
}

function authenticate(bool $register): array
{
    $input = jsonInput();
    $email = field($input, 'email', 190);
    $password = $input['password'] ?? null;
    if (!filter_var($email, FILTER_VALIDATE_EMAIL) || !is_string($password) || !$password) {
        fail(422, 'INVALID_LOGIN', 'Periksa email dan kata sandi.');
    }
    if ($register) {
        $name = field($input, 'name', 100);
        validateNewPassword($password);
        try {
            query('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
                [$name, $email, password_hash($password, PASSWORD_DEFAULT)]);
        } catch (PDOException $error) {
            if (($error->errorInfo[1] ?? null) === 1062) {
                fail(409, 'DUPLICATE_EMAIL', 'Email ini sudah terdaftar. Silakan masuk.');
            }
            throw $error;
        }
    }

    $user = query('SELECT id, role_version, password_hash FROM users WHERE email = ?', [$email])->fetch();
    if (!$user || !verifyAccountPassword($user, $password)) {
        fail(401, 'INVALID_LOGIN', 'Email atau kata sandi salah.');
    }
    startSession();
    session_regenerate_id(true);
    $_SESSION = [
        'user' => ['id' => $user['id']],
        'role_version' => $user['role_version'],
        'started' => time(),
        'last_seen' => time(),
    ];
    return ['user' => profile()];
}

function changePassword(): array
{
    $user = requireUser();
    $input = jsonInput();
    $next = $input['newPassword'] ?? null;
    validateNewPassword($next);
    $account = query('SELECT id, password_hash FROM users WHERE id=?', [$user['id']])->fetch();
    if (!$account || !verifyAccountPassword($account, $input['password'] ?? null)) {
        fail(403, 'INVALID_PASSWORD', 'Kata sandi saat ini salah.');
    }
    if ($next === $input['password']) {
        fail(422, 'SAME_PASSWORD', 'Pilih kata sandi yang berbeda.');
    }
    $changed = query('UPDATE users SET password_hash=?, role_version=role_version+1
        WHERE id=? AND role_version=? AND password_hash=?',
        [password_hash($next, PASSWORD_DEFAULT), $user['id'], $_SESSION['role_version'], $account['password_hash']]);
    if (!$changed->rowCount()) {
        fail(409, 'ACCOUNT_CHANGED', 'Akun berubah. Silakan masuk kembali.');
    }
    return logout();
}

function logout(): array
{
    startSession();
    $_SESSION = [];
    session_destroy();
    setcookie(session_name(), '', ['expires' => 1, 'path' => '/', 'httponly' => true, 'samesite' => 'Lax']);
    return ['user' => null];
}
