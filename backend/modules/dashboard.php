<?php

declare(strict_types=1);

function dashboard(): array
{
    requireUser('admin');
    query("SET time_zone = '+07:00'");
    $stats = query("SELECT
        (SELECT COUNT(*) FROM users WHERE role = 'user') AS users,
        (SELECT COUNT(*) FROM programs WHERE is_active) AS programs,
        (SELECT COUNT(*) FROM pathways WHERE is_active) AS paths,
        (SELECT COUNT(*) FROM program_candidates WHERE status = 'pending') AS pending")->fetch();

    $stats['recent'] = query("SELECT id, name, DATE(created_at) AS joined
        FROM users WHERE role = 'user' ORDER BY created_at DESC, id DESC LIMIT 5")->fetchAll();
    $counts = query("SELECT DATE(created_at), COUNT(*) FROM users
        WHERE role = 'user' AND created_at >= CURRENT_DATE - INTERVAL 29 DAY
        GROUP BY DATE(created_at)")->fetchAll(PDO::FETCH_KEY_PAIR);
    $today = new DateTimeImmutable('today', new DateTimeZone('Asia/Jakarta'));
    for ($i = 29; $i >= 0; $i--) {
        $date = $today->modify("-$i days")->format('Y-m-d');
        $stats['registrations'][] = ['date' => $date, 'count' => $counts[$date] ?? 0];
    }

    $stats['roadmaps'] = query("SELECT p.slug, p.name, COUNT(e.id) AS learners,
        COALESCE(t.topics, 0) AS topics, COALESCE(t.missing, 0) AS missing,
        ROUND(100 * COALESCE(SUM(c.done), 0) / NULLIF(COUNT(e.id) * t.topics, 0)) AS progress
        FROM pathways p
        LEFT JOIN (
            SELECT pathway_id, COUNT(*) AS topics,
                SUM(resource_url IS NULL OR TRIM(resource_url) = '') AS missing
            FROM pathway_skills GROUP BY pathway_id
        ) t ON t.pathway_id = p.id
        LEFT JOIN (SELECT up.id, up.pathway_id FROM user_pathways up
            JOIN users u ON u.id = up.user_id WHERE u.role = 'user'
        ) e ON e.pathway_id = p.id
        LEFT JOIN (SELECT user_pathway_id, COUNT(*) AS done
            FROM user_pathway_skill_progress WHERE is_completed GROUP BY user_pathway_id
        ) c ON c.user_pathway_id = e.id
        WHERE p.is_active GROUP BY p.id, t.topics, t.missing
        ORDER BY learners DESC, p.name")->fetchAll();

    $stats['deadlines'] = query("SELECT id, title, deadline FROM programs
        WHERE is_active AND registration_status <> 'closed'
        AND deadline BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL 14 DAY
        ORDER BY deadline, title")->fetchAll();
    $stats['reviews'] = query("SELECT COUNT(*) AS total,
        COUNT(IF(feedback->>'$.method' = 'groq', 1, NULL)) AS groq,
        COUNT(IF(feedback->>'$.method' = 'gemini', 1, NULL)) AS gemini
        FROM cv_reviews")->fetch();
    $stats['limit'] = DAILY_REVIEW_LIMIT;
    $stats['used'] = (int) query("SELECT attempts FROM gemini_usage
        WHERE bucket = 'daily' AND window_start = ?", [intdiv(time(), 86400) * 86400])->fetchColumn();
    return $stats;
}
