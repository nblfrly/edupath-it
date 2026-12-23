<?php

declare(strict_types=1);

require_once __DIR__ . '/gemini.php';

function reserveGeminiRequest(int $userId): void
{
    $db = database();
    $db->beginTransaction();
    $now = time();
    foreach ([['daily', 86400, 50], ["user:$userId", 600, 3]] as [$bucket, $seconds, $limit]) {
        $start = $now - $now % $seconds;
        query('INSERT INTO gemini_usage (bucket, window_start, attempts) VALUES (?, ?, 1)
            ON DUPLICATE KEY UPDATE attempts = IF(window_start = ?, attempts + 1, 1), window_start = ?',
            [$bucket, $start, $start, $start]);
        $used = query('SELECT attempts FROM gemini_usage WHERE bucket = ?', [$bucket])->fetchColumn();
        if ($used > $limit) {
            $db->rollBack();
            header('Retry-After: ' . ($start + $seconds - $now));
            fail(429, 'REVIEW_LIMIT', 'Batas review Gemini tercapai. Gunakan metode lokal atau coba lagi nanti.');
        }
    }
    $db->commit();
}

function reviews(): array
{
    $user = requireUser();
    $rows = query('SELECT r.id, p.name, r.created_at, r.average_score, r.feedback
        FROM cv_reviews r JOIN pathways p ON p.id=r.pathway_id
        WHERE user_id=? ORDER BY r.id DESC', [$user['id']])->fetchAll();
    foreach ($rows as &$row) {
        $row['feedback'] = json_decode($row['feedback'], true);
    }
    return $rows;
}

function reviewCv(): array
{
    $user = requireUser();
    $input = jsonInput();
    $pdf = null;
    if (isset($input['pdf'])) {
        if (($input['method'] ?? '') !== 'gemini' || ($input['pdfConsent'] ?? false) !== true) {
            fail(422, 'PDF_CONSENT', 'Konfirmasi pengiriman file PDF ke Gemini.');
        }
        $pdf = field($input, 'pdf', 5592408);
        $bytes = base64_decode($pdf, true);
        if (!$bytes || strlen($bytes) > 4194304 || !str_starts_with($bytes, '%PDF-')) {
            fail(422, 'INVALID_PDF', 'Gunakan PDF valid maksimal 4 MB.');
        }
        unset($bytes);
    }
    $text = $pdf ? '' : field($input, 'text', 100000);
    $path = positiveId($input['path'] ?? null);
    $gemini = ($input['method'] ?? 'local') === 'gemini';
    $count = $gemini ? null : positiveId($input['count'] ?? null);
    $skills = query('SELECT s.name FROM pathway_skills s JOIN pathways p ON s.pathway_id=p.id
        WHERE p.is_active AND p.id=? ORDER BY s.sort_order', [$path])->fetchAll(PDO::FETCH_COLUMN);
    if (!$skills || $count > 3 || (!$pdf && strlen($text) < 40)) {
        fail(422, 'INVALID_REVIEW', 'Periksa jalur, jumlah pengecekan, dan teks CV.');
    }
    if ($gemini) {
        if (($input['consent'] ?? false) !== true) {
            fail(422, 'CONSENT', 'Konfirmasi pengiriman teks CV ke Gemini.');
        }
        if (count(reviews()) >= 5) {
            fail(409, 'HISTORY_FULL', 'Riwayat penuh. Hapus satu hasil terlebih dahulu.');
        }
        $name = query('SELECT name FROM pathways WHERE id=?', [$path])->fetchColumn();
        $feedback = geminiReview($text, $name, $skills, $user['id'], $pdf);
    } else {
        $feedback = localReview(strtolower($text), $skills, $count);
    }
    return saveReview($user['id'], $path, $feedback);
}

function localReview(string $text, array $skills, int $count): array
{
    $matches = array_values(array_filter($skills, fn($skill) => str_contains($text, strtolower($skill))));
    $checks = [
        'Kelengkapan' => [
            'Cantumkan alamat email.' => preg_match('/\S+@\S+\.\S+/', $text),
            'Tambahkan pendidikan atau pelatihan.' => preg_match('/pendidikan|education|universi|sekolah|pelatihan/', $text),
            'Jelaskan pengalaman atau proyek.' => preg_match('/pengalaman|experience|proyek|project|magang/', $text),
            'Cantumkan keterampilan.' => preg_match('/skill|keahlian|keterampilan|kompetensi/', $text),
        ],
        'Kesesuaian jalur' => [
            'Sebutkan satu topik yang kamu kuasai, misalnya ' . $skills[0] . '.' => count($matches) >= 1,
            'Tambahkan keterampilan relevan kedua jika kamu menguasainya.' => count($matches) >= 2,
        ],
        'Bukti pekerjaan' => [
            'Sertakan tautan portofolio.' => preg_match('/https?:\/\/|github\.com|behance\.net/', $text),
            'Jelaskan hasil terukur, misalnya waktu yang dihemat.' => preg_match('/\d+\s*(%|pengguna|users|detik|jam|proyek)/', $text),
        ],
    ];
    $feedback = ['skills' => $matches, 'checks' => []];
    foreach (array_slice($checks, 0, $count) as $name => $rules) {
        $score = round(100 * count(array_filter($rules)) / count($rules));
        $feedback['checks'][] = [
            'name' => $name, 'score' => $score,
            'tips' => array_keys(array_filter($rules, fn($pass) => !$pass)),
        ];
    }
    return $feedback;
}

function saveReview(int $userId, int $path, array $feedback): array
{
    $scores = isset($feedback['total']) ? [$feedback['total']] : array_column($feedback['checks'], 'score');
    $db = database();
    $db->beginTransaction();
    query('SELECT id FROM users WHERE id=? FOR UPDATE', [$userId]);
    if (query('SELECT COUNT(*) FROM cv_reviews WHERE user_id=?', [$userId])->fetchColumn() >= 5) {
        fail(409, 'HISTORY_FULL', 'Riwayat penuh. Hapus satu hasil sebelum memulai review baru.');
    }
    query('INSERT INTO cv_reviews (user_id, pathway_id, score_1, score_2, score_3, feedback)
        VALUES (?, ?, ?, ?, ?, ?)', [$userId, $path, ...array_pad($scores, 3, null), json_encode($feedback)]);
    $id = $db->lastInsertId();
    $db->commit();
    return ['id' => $id];
}

function deleteReview(): array
{
    $user = requireUser();
    $id = positiveId(jsonInput()['id'] ?? null);
    if (!query('DELETE FROM cv_reviews WHERE id=? AND user_id=?', [$id, $user['id']])->rowCount()) {
        fail(404, 'NOT_FOUND', 'Hasil review tidak ditemukan.');
    }
    return ['id' => $id];
}
