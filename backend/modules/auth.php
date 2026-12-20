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

    $user = query('SELECT id, name, role FROM users WHERE id = ?', [$id])->fetch();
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
        if (strlen($password) < 8 || strlen($password) > 72 || str_contains($password, "\0")) {
            fail(422, 'WEAK_PASSWORD', 'Gunakan kata sandi sepanjang 8–72 byte.');
        }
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

    $user = query('SELECT id, password_hash FROM users WHERE email = ?', [$email])->fetch();
    if (!$user || !password_verify($password, $user['password_hash'] ?? '')) {
        fail(401, 'INVALID_LOGIN', 'Email atau kata sandi salah.');
    }
    startSession();
    session_regenerate_id(true);
    $_SESSION = ['user' => ['id' => $user['id']]];
    return ['user' => profile()];
}

function logout(): array
{
    startSession();
    $_SESSION = [];
    session_destroy();
    setcookie(session_name(), '', ['expires' => 1, 'path' => '/', 'httponly' => true, 'samesite' => 'Lax']);
    return ['user' => null];
}
