<?php

declare(strict_types=1);

function listUsers(): array
{
    requireUser('super_admin');
    return query('SELECT id, name, email, role FROM users ORDER BY role DESC, name, id')->fetchAll();
}

function changeUserRole(): array
{
    $actor = requireUser('super_admin');
    $input = jsonInput();
    $id = positiveId($input['id'] ?? null);
    $role = $input['role'] ?? null;
    if ($id === $actor['id'] || !in_array($role, ['admin', 'user'], true)) {
        fail(422, 'INVALID_ROLE', 'Perubahan akses ini tidak diizinkan.');
    }

    $password = $input['password'] ?? null;
    $hash = query('SELECT password_hash FROM users WHERE id=?', [$actor['id']])->fetchColumn();
    if (!is_string($password) || strlen($password) > 72 || !password_verify($password, $hash)) {
        fail(403, 'INVALID_PASSWORD', 'Kata sandi Super Admin salah.');
    }

    $previous = $role === 'admin' ? 'user' : 'admin';
    $updated = query('UPDATE users SET role=?, role_version=role_version+1 WHERE id=? AND role=?',
        [$role, $id, $previous]);
    if (!$updated->rowCount()) {
        fail(409, 'ROLE_CONFLICT', 'Akses tidak dapat diubah. Muat ulang daftar pengguna.');
    }
    return compact('id', 'role');
}
