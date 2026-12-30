<?php

declare(strict_types=1);

require_once __DIR__ . '/aiReview.php';

const DAILY_REVIEW_LIMIT = 50;

const PERSONAL_REVIEW_LIMIT = 3;
const REVIEW_WINDOW = 600;

function reviewQuota(): array
{
    $user = requireUser();
    return quotaFor($user['id']);
}

function quotaFor(int $userId): array
{
    $now = time();
    $account = "user:$userId";
    $start = $now - $now % REVIEW_WINDOW;
    $day = $now - $now % 86400;
    $usage = query('SELECT bucket, attempts FROM gemini_usage
        WHERE (bucket = ? AND window_start = ?) OR (bucket = ? AND window_start = ?)',
        [$account, $start, 'daily', $day])->fetchAll(PDO::FETCH_KEY_PAIR);
    return [
        'remaining' => max(0, PERSONAL_REVIEW_LIMIT - ($usage[$account] ?? 0)),
        'limit' => PERSONAL_REVIEW_LIMIT,
        'resetIn' => $start + REVIEW_WINDOW - $now,
        'dailyRemaining' => max(0, DAILY_REVIEW_LIMIT - ($usage['daily'] ?? 0)),
        'dailyResetIn' => $day + 86400 - $now,
        'history' => query('SELECT COUNT(*) FROM cv_reviews WHERE user_id=?', [$userId])->fetchColumn(),
    ];
}

function incrementUsage(string $bucket, int $start): void
{
    query('INSERT INTO gemini_usage (bucket, window_start, attempts) VALUES (?, ?, 1)
        ON DUPLICATE KEY UPDATE attempts = IF(window_start = ?, attempts + 1, 1), window_start = ?',
        [$bucket, $start, $start, $start]);
}

function reserveReviewRequest(int $userId): void
{
    $quota = quotaFor($userId);
    if (!$quota['remaining']) {
        header('Retry-After: ' . $quota['resetIn']);
        fail(429, 'ACCOUNT_LIMIT', 'Kuota akun habis. Tunggu sampai kuota diperbarui.');
    }
    $db = database();
    $db->beginTransaction();
    incrementUsage('daily', intdiv(time(), 86400) * 86400);
    if (query("SELECT attempts FROM gemini_usage WHERE bucket = 'daily'")->fetchColumn() > DAILY_REVIEW_LIMIT) {
        $db->rollBack();
        header('Retry-After: ' . $quota['dailyResetIn']);
        fail(429, 'DAILY_LIMIT', 'Kuota harian EduPath habis. Coba lagi pukul 07.00 WIB.');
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
    $input = jsonInput(6 * 1024 * 1024);
    $method = $input['method'] ?? null;
    if (!in_array($method, ['gemini', 'groq'], true)) {
        fail(422, 'INVALID_METHOD', 'Pilih Google Gemini atau Groq.');
    }
    if (($input['consent'] ?? false) !== true) {
        fail(422, 'CONSENT', 'Konfirmasi pengiriman CV ke penyedia yang dipilih.');
    }
    $pdf = null;
    if (isset($input['pdf'])) {
        if ($method !== 'gemini' || ($input['pdfConsent'] ?? false) !== true) {
            fail(422, 'PDF_CONSENT', 'Konfirmasi pengiriman file PDF ke Gemini.');
        }
        $pdf = field($input, 'pdf', 5592408);
        $bytes = base64_decode($pdf, true);
        if (!$bytes || strlen($bytes) > 4194304 || !str_starts_with($bytes, '%PDF-')) {
            fail(422, 'INVALID_PDF', 'Gunakan PDF valid maksimal 4 MB.');
        }
        unset($bytes);
    }
    $images = [];
    if (isset($input['images'])) {
        if ($method !== 'groq' || ($input['pdfConsent'] ?? false) !== true) {
            fail(422, 'PDF_CONSENT', 'Konfirmasi pengiriman gambar CV ke Groq.');
        }
        $images = $input['images'];
        if (!is_array($images) || !$images || count($images) > 3) {
            fail(422, 'IMAGE_COUNT', 'Groq menerima satu sampai tiga halaman gambar.');
        }
        $size = 0;
        foreach ($images as $image) {
            $bytes = is_string($image) ? base64_decode($image, true) : false;
            $info = $bytes ? @getimagesizefromstring($bytes) : false;
            if (!$info || $info[2] !== IMAGETYPE_JPEG || max($info[0], $info[1]) > 1600) {
                fail(422, 'INVALID_IMAGE', 'Gambar halaman CV tidak valid.');
            }
            $size += strlen($bytes);
        }
        if ($size > 4194304) {
            fail(422, 'IMAGE_SIZE', 'Ukuran gambar melebihi 4 MB. Pilih Gemini atau perkecil PDF.');
        }
    }
    $text = $pdf || $images ? '' : field($input, 'text', 100000);
    $path = positiveId($input['path'] ?? null);
    $skills = query('SELECT s.name FROM pathway_skills s JOIN pathways p ON s.pathway_id=p.id
        WHERE p.is_active AND p.id=? ORDER BY s.sort_order', [$path])->fetchAll(PDO::FETCH_COLUMN);
    if (!$skills || (!$pdf && !$images && mb_strlen($text) < 40)) {
        fail(422, 'INVALID_REVIEW', 'Periksa jalur dan pastikan teks CV terbaca.');
    }
    session_write_close();
    // MySQL melepas kunci saat koneksi permintaan ini ditutup, termasuk saat AI gagal.
    if (query('SELECT GET_LOCK(?, 0)', ['edupath:review:' . $user['id']])->fetchColumn() != 1) {
        fail(409, 'REVIEW_BUSY', 'Review sedang berjalan. Tunggu hasilnya di riwayat.');
    }
    if (query('SELECT COUNT(*) FROM cv_reviews WHERE user_id=?', [$user['id']])->fetchColumn() >= 5) {
        fail(409, 'HISTORY_FULL', 'Riwayat penuh. Hapus satu hasil terlebih dahulu.');
    }
    $name = query('SELECT name FROM pathways WHERE id=?', [$path])->fetchColumn();
    $feedback = aiReview($method, $text, $name, $skills, $user['id'], $pdf, $images);
    return saveReview($user['id'], $path, $feedback);
}

function saveReview(int $userId, int $path, array $feedback): array
{
    $db = database();
    $db->beginTransaction();
    query('SELECT id FROM users WHERE id=? FOR UPDATE', [$userId]);
    if (query('SELECT COUNT(*) FROM cv_reviews WHERE user_id=?', [$userId])->fetchColumn() >= 5) {
        fail(409, 'HISTORY_FULL', 'Riwayat penuh. Hapus satu hasil sebelum memulai review baru.');
    }
    query('INSERT INTO cv_reviews (user_id, pathway_id, score_1, feedback)
        VALUES (?, ?, ?, ?)', [$userId, $path, $feedback['total'], json_encode($feedback)]);
    $id = $db->lastInsertId();
    incrementUsage("user:$userId", intdiv(time(), REVIEW_WINDOW) * REVIEW_WINDOW);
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
