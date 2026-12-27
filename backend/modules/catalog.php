<?php

declare(strict_types=1);

function catalog(): array
{
    $paths = query('SELECT id, slug, name, description, source_url FROM pathways WHERE is_active ORDER BY id')->fetchAll();
    $topics = query('SELECT id, pathway_id, name, description, resource_url FROM pathway_skills ORDER BY sort_order, id')->fetchAll();
    $programs = query('SELECT id, title, category, provider_name, description, mode, location, deadline,
        source_url, registration_url, fee_type, fee_amount, fee_currency, duration_label, registration_status,
        requirements FROM programs WHERE is_active ORDER BY id DESC')->fetchAll();
    $links = query('SELECT pp.program_id, pp.pathway_id FROM program_pathways pp
        JOIN programs p ON p.id=pp.program_id WHERE p.is_active')->fetchAll();
    return compact('paths', 'topics', 'programs', 'links');
}

function dashboard(): array
{
    requireUser('admin');
    return query("SELECT (SELECT COUNT(*) FROM programs WHERE is_active) AS programs,
        (SELECT COUNT(*) FROM pathways WHERE is_active) AS paths,
        (SELECT COUNT(*) FROM program_candidates WHERE status = 'pending') AS pending")->fetch();
}

function programDetails(array $input): array
{
    $fields = [];
    foreach (['location' => 150, 'duration_label' => 100, 'requirements' => 10000, 'source_url' => 500] as $key => $limit) {
        if (array_key_exists($key, $input)) {
            $fields[$key] = in_array($input[$key], ['', null], true) ? null : field($input, $key, $limit);
        }
    }
    $source = $fields['source_url'] ?? null;
    if ($source && (!filter_var($source, FILTER_VALIDATE_URL) || parse_url($source, PHP_URL_SCHEME) !== 'https')) {
        fail(422, 'INVALID_SOURCE', 'Tautan sumber harus menggunakan HTTPS.');
    }
    if (isset($input['registration_status'])) {
        if (!in_array($input['registration_status'], ['unknown', 'open', 'upcoming', 'closed'], true)) {
            fail(422, 'INVALID_STATUS', 'Status pendaftaran tidak valid.');
        }
        $fields['registration_status'] = $input['registration_status'];
    }
    if (isset($input['fee_type'])) {
        $type = $input['fee_type'];
        if (!in_array($type, ['unknown', 'free', 'paid'], true)) {
            fail(422, 'INVALID_FEE', 'Pilih jenis biaya.');
        }
        $amount = $input['fee_amount'] ?? '';
        $currency = $input['fee_currency'] ?? 'IDR';
        $priced = $type === 'paid' && $amount !== '' && $amount !== null;
        if ($priced && (!is_scalar($amount) || is_bool($amount) || !preg_match('/^\d{1,10}(\.\d{1,2})?$/D', (string) $amount)
            || (float) $amount <= 0 || !is_string($currency) || !preg_match('/^[A-Z]{3}$/D', $currency))) {
            fail(422, 'INVALID_PRICE', 'Periksa nominal dan kode mata uang.');
        }
        $fields['fee_type'] = $type;
        $fields['fee_amount'] = $priced ? $amount : ($type === 'free' ? 0 : null);
        $fields['fee_currency'] = $priced ? $currency : null;
    }
    return $fields;
}

function saveProgram(): array
{
    $admin = requireUser('admin');
    $input = jsonInput();
    $id = isset($input['id']) ? positiveId($input['id']) : null;
    $paths = $input['paths'] ?? [];
    if (!is_array($paths) || !$paths) {
        fail(422, 'MISSING_PATH', 'Pilih minimal satu jalur.');
    }
    $paths = array_unique(array_map('positiveId', $paths));
    $mode = $input['mode'] ?? '';
    if (!in_array($mode, ['online', 'offline', 'hybrid'], true)) {
        fail(422, 'INVALID_MODE', 'Pilih mode belajar.');
    }

    $url = trim((string) ($input['registration_url'] ?? ''));
    if ($url !== '' && (strlen($url) > 500 || !filter_var($url, FILTER_VALIDATE_URL)
        || parse_url($url, PHP_URL_SCHEME) !== 'https')) {
        fail(422, 'INVALID_URL', 'Gunakan URL HTTPS yang valid.');
    }
    $deadline = ($input['deadline'] ?? '') ?: null;
    if ($deadline && (!is_string($deadline) || !preg_match('/^\d{4}-\d{2}-\d{2}$/', $deadline)
        || !checkdate((int) substr($deadline, 5, 2), (int) substr($deadline, 8), (int) $deadline))) {
        fail(422, 'INVALID_DATE', 'Tanggal tidak valid.');
    }
    $values = [field($input, 'title', 200), field($input, 'provider_name', 150),
        field($input, 'category', 50), field($input, 'description', 10000), $mode, $url ?: null, $deadline];
    $details = programDetails($input);
    $db = database();
    $db->beginTransaction();
    if ($id) {
        if (!query('SELECT id FROM programs WHERE id=? AND is_active FOR UPDATE', [$id])->fetch()) {
            fail(404, 'NOT_FOUND', 'Program tidak tersedia.');
        }
        query('UPDATE programs SET title=?, provider_name=?, category=?, description=?, mode=?,
            registration_url=?, deadline=? WHERE id=?', [...$values, $id]);
        $placeholders = implode(',', array_fill(0, count($paths), '?'));
        query("DELETE FROM program_pathways WHERE program_id=? AND pathway_id NOT IN ($placeholders)", [$id, ...$paths]);
    } else {
        query('INSERT INTO programs (title, provider_name, category, description, mode, registration_url, deadline, created_by)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)', [...$values, $admin['id']]);
        $id = (int) $db->lastInsertId();
    }
    if ($details) {
        $columns = implode(', ', array_map(fn($key) => "$key=?", array_keys($details)));
        query("UPDATE programs SET $columns WHERE id=?", [...array_values($details), $id]);
    }
    foreach ($paths as $path) {
        if (!query('SELECT id FROM pathways WHERE id=? AND is_active', [$path])->fetchColumn()) {
            fail(422, 'INVALID_PATH', 'Jalur tidak tersedia.');
        }
        query('INSERT INTO program_pathways (program_id, pathway_id) VALUES (?, ?)
            ON DUPLICATE KEY UPDATE program_id=program_id', [$id, $path]);
    }
    $db->commit();
    return ['id' => $id];
}

function archiveProgram(): array
{
    requireUser('admin');
    $id = positiveId(jsonInput()['id'] ?? null);
    query('UPDATE programs SET is_active=0 WHERE id=?', [$id]);
    return ['id' => $id];
}
