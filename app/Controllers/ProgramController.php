<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\JsonResponse;
use App\Core\Request;
use App\Middleware\AuthMiddleware;
use App\Repositories\ProgramRepository;

final class ProgramController
{
    public function __construct(private readonly ProgramRepository $programs = new ProgramRepository()) {}

    public function index(): never
    {
        $admin = (($_SESSION['user']['role'] ?? '') === 'admin');
        JsonResponse::send(['data' => $this->programs->all(
            Request::query('q'),
            Request::query('category'),
            Request::query('mode'),
            $admin && Request::query('includeInactive') === '1',
        )]);
    }

    public function show(string $id): never
    {
        $isAdmin = (($_SESSION['user']['role'] ?? '') === 'admin');
        $program = ctype_digit($id) ? $this->programs->find((int) $id, $isAdmin) : null;
        if ($program === null) {
            JsonResponse::send(['message' => 'Program tidak ditemukan.'], 404);
        }
        JsonResponse::send(['data' => $program]);
    }

    public function create(): never
    {
        $userId = AuthMiddleware::admin();
        AuthMiddleware::csrf();
        $input = $this->validate(Request::json());
        JsonResponse::send(['data' => $this->programs->create($input, $userId)], 201);
    }

    public function update(string $id): never
    {
        AuthMiddleware::admin();
        AuthMiddleware::csrf();
        if (!ctype_digit($id) || $this->programs->find((int) $id, true) === null) {
            JsonResponse::send(['message' => 'Program tidak ditemukan.'], 404);
        }
        JsonResponse::send(['data' => $this->programs->update((int) $id, $this->validate(Request::json()))]);
    }

    public function delete(string $id): never
    {
        AuthMiddleware::admin();
        AuthMiddleware::csrf();
        if (!ctype_digit($id) || !$this->programs->delete((int) $id)) {
            JsonResponse::send(['message' => 'Program tidak ditemukan.'], 404);
        }
        JsonResponse::send(['data' => ['deleted' => true]]);
    }

    private function validate(array $input): array
    {
        $nama = trim((string) ($input['nama'] ?? ''));
        $penyedia = trim((string) ($input['penyedia'] ?? ''));
        $jalur = trim((string) ($input['jalur'] ?? ''));
        $mode = strtolower((string) ($input['mode'] ?? 'online'));
        $status = strtolower((string) ($input['status'] ?? 'draft'));
        $url = trim((string) ($input['url'] ?? ''));
        if ($nama === '' || $penyedia === '' || $jalur === '' || !in_array($mode, ['online', 'offline', 'hybrid'], true)
            || !in_array($status, ['active', 'draft', 'inactive'], true) || ($url !== '' && filter_var($url, FILTER_VALIDATE_URL) === false)) {
            JsonResponse::send(['message' => 'Data program tidak valid.'], 422);
        }
        return [
            'nama' => $nama, 'penyedia' => $penyedia, 'jalur' => $jalur, 'mode' => $mode, 'status' => $status,
            'biaya' => max(0, (int) ($input['biaya'] ?? 0)), 'durasi' => max(1, (int) ($input['durasi'] ?? 1)),
            'satuan' => in_array($input['satuan'] ?? '', ['minggu', 'bulan'], true) ? $input['satuan'] : 'bulan',
            'desc' => trim((string) ($input['desc'] ?? '')), 'url' => $url,
        ];
    }
}
