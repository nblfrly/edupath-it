<?php

declare(strict_types=1);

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
    $text = strtolower(field($input, 'text', 100000));
    $path = positiveId($input['path'] ?? null);
    $count = positiveId($input['count'] ?? null);
    $skills = query('SELECT s.name FROM pathway_skills s JOIN pathways p ON s.pathway_id=p.id
        WHERE p.is_active AND p.id=? ORDER BY s.sort_order', [$path])->fetchAll(PDO::FETCH_COLUMN);
    if (!$skills || $count > 3 || strlen($text) < 40) {
        fail(422, 'INVALID_REVIEW', 'Periksa jalur, jumlah pengecekan, dan teks CV.');
    }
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
    $scores = [];
    $feedback = ['skills' => $matches, 'checks' => []];
    foreach (array_slice($checks, 0, $count) as $name => $rules) {
        $score = round(100 * count(array_filter($rules)) / count($rules));
        $scores[] = $score;
        $feedback['checks'][] = [
            'name' => $name, 'score' => $score,
            'tips' => array_keys(array_filter($rules, fn($pass) => !$pass)),
        ];
    }
    $db = database();
    $db->beginTransaction();
    query('SELECT id FROM users WHERE id=? FOR UPDATE', [$user['id']]);
    if (query('SELECT COUNT(*) FROM cv_reviews WHERE user_id=?', [$user['id']])->fetchColumn() >= 5) {
        fail(409, 'HISTORY_FULL', 'Riwayat penuh. Hapus satu hasil sebelum memulai review baru.');
    }
    query('INSERT INTO cv_reviews (user_id, pathway_id, score_1, score_2, score_3, feedback)
        VALUES (?, ?, ?, ?, ?, ?)', [$user['id'], $path, ...array_pad($scores, 3, null), json_encode($feedback)]);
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
