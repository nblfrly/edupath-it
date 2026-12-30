<?php

declare(strict_types=1);

require_once __DIR__ . '/aiReview.php';

const DAILY_REVIEW_LIMIT = 50;

function reserveReviewRequest(int $userId): void
{
    $db = database();
    $db->beginTransaction();
    $now = time();
    foreach ([['daily', 86400, DAILY_REVIEW_LIMIT], ["user:$userId", 600, 3]] as [$bucket, $seconds, $limit]) {
        $start = $now - $now % $seconds;
        query('INSERT INTO gemini_usage (bucket, window_start, attempts) VALUES (?, ?, 1)
            ON DUPLICATE KEY UPDATE attempts = IF(window_start = ?, attempts + 1, 1), window_start = ?',
            [$bucket, $start, $start, $start]);
        $used = query('SELECT attempts FROM gemini_usage WHERE bucket = ?', [$bucket])->fetchColumn();
        if ($used > $limit) {
            $db->rollBack();
            header('Retry-After: ' . ($start + $seconds - $now));
            fail(429, 'REVIEW_LIMIT', 'Kuota review AI habis. Coba lagi setelah kuota diperbarui.');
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
    if (count(reviews()) >= 5) {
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
