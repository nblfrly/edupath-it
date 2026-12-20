<?php

declare(strict_types=1);

function updateProgress(): array
{
    $user = requireUser();
    $input = jsonInput();
    $skill = positiveId($input['skill'] ?? null);
    $path = query('SELECT p.id FROM pathways p JOIN pathway_skills s ON p.id=s.pathway_id
        WHERE s.id=? AND p.is_active', [$skill])->fetchColumn();
    if (!$path) {
        fail(404, 'NOT_FOUND', 'Topik tidak ditemukan.');
    }

    $db = database();
    $db->beginTransaction();
    query('INSERT INTO user_pathways (user_id, pathway_id) VALUES (?, ?)
        ON DUPLICATE KEY UPDATE id=LAST_INSERT_ID(id)', [$user['id'], $path]);
    $id = (int) $db->lastInsertId();
    if (isset($input['done'])) {
        if (!is_bool($input['done'])) {
            fail(422, 'INVALID_STATUS', 'Status tidak valid.');
        }
        $done = (int) $input['done'];
        query('INSERT INTO user_pathway_skill_progress (user_pathway_id, pathway_skill_id, is_completed, completed_at)
            VALUES (?, ?, ?, IF(?, NOW(), NULL))
            ON DUPLICATE KEY UPDATE is_completed=?, completed_at=IF(?, NOW(), NULL)',
            [$id, $skill, $done, $done, $done, $done]);
        $remaining = query('SELECT s.id FROM pathway_skills s LEFT JOIN user_pathway_skill_progress p
            ON s.id=p.pathway_skill_id AND p.user_pathway_id=? AND p.is_completed
            WHERE s.pathway_id=? AND p.id IS NULL ORDER BY s.sort_order, s.id LIMIT 1', [$id, $path])->fetchColumn();
        query('UPDATE user_pathways SET status=? WHERE id=?', [$remaining ? 'in_progress' : 'completed', $id]);
        if ($done && $remaining) {
            $skill = $remaining;
        }
    }
    query('INSERT INTO pathway_activity (enrollment_id, skill_id) VALUES (?, ?)
        ON DUPLICATE KEY UPDATE skill_id=?, updated_at=NOW(6)', [$id, $skill, $skill]);
    $db->commit();
    return ['user' => profile()];
}
