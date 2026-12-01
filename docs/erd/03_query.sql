-- 03_query.sql - Query untuk aplikasi EduPath IT
-- PENGUJIAN: pakai database edupath_test dulu.
-- Semua query di bawah ini SELECT (hanya membaca data)

USE edupath_it;

-- 1. Pertanyaan bisnis: Menampilkan daftar program yang aktif.
-- Halaman/Fitur: Direktori Program (F1).
-- Teknik: SELECT, WHERE, ORDER BY.
-- Jumlah hasil: 10 baris.
SELECT
    id,
    title,
    provider_name,
    category,
    mode,
    fee_type,
    fee_amount,
    fee_currency,
    deadline
FROM programs
WHERE is_active = TRUE
ORDER BY title ASC;

-- 2. Pertanyaan bisnis: Menampilkan program beserta jalur karier
--    yang relevan dengan program tersebut.
-- Halaman/Fitur: Detail Program / Rekomendasi Program (F1).
-- Teknik: JOIN tiga tabel (programs, program_pathways, pathways).
-- Jumlah hasiL: 13 baris.
SELECT
    p.id AS program_id,
    p.title AS nama_program,
    p.provider_name AS penyelenggara,
    pa.name AS nama_pathway,
    pp.relevance_note
FROM programs p
JOIN program_pathways pp
    ON p.id = pp.program_id
JOIN pathways pa
    ON pp.pathway_id = pa.id
WHERE p.is_active = TRUE
ORDER BY p.title ASC, pa.name ASC;

-- 3. Pertanyaan bisnis: Menampilkan program yang belum dipetakan
--    ke jalur karier mana pun.
-- Halaman/Fitur: Pemeriksaan Data Program oleh Admin (F5).
-- Teknik: LEFT JOIN dan IS NULL.
-- Jumlah hasil: 1 baris.
SELECT
    p.id,
    p.title,
    p.provider_name,
    p.category
FROM programs p
LEFT JOIN program_pathways pp
    ON p.id = pp.program_id
WHERE pp.program_id IS NULL
ORDER BY p.title ASC;

-- 4. Pertanyaan bisnis: Menampilkan jalur karier yang memiliki
--    minimal tiga skill.
-- Halaman/Fitur: Daftar Jalur Karier (F2).
-- Teknik: JOIN, GROUP BY, HAVING.
-- Jumlah hasil: 10 baris.
SELECT
    pa.id AS pathway_id,
    pa.name AS nama_pathway,
    COUNT(ps.id) AS jumlah_skill
FROM pathways pa
JOIN pathway_skills ps
    ON pa.id = ps.pathway_id
GROUP BY pa.id, pa.name
HAVING COUNT(ps.id) >= 3
ORDER BY pa.name ASC;

-- 5. Pertanyaan bisnis: Menampilkan jalur karier yang memiliki
--    skill dengan nama mengandung kata SQL.
-- Halaman/Fitur: Pencarian Jalur Karier (F2).
-- Teknik: Subquery dengan IN.
-- Jumlah hasil: 3 baris.
SELECT
    id,
    name AS nama_pathway,
    description
FROM pathways
WHERE id IN (
    SELECT pathway_id
    FROM pathway_skills
    WHERE name LIKE '%SQL%'
)
ORDER BY name ASC;

-- 6. Pertanyaan bisnis: Menampilkan riwayat review CV beserta
--    nama pengguna dan jalur karier targetnya.
-- Halaman/Fitur: Riwayat Review CV (F3).
-- Teknik: JOIN tiga tabel (cv_reviews, users, pathways).
-- Jumlah hasil: 6 baris.
SELECT
    cr.id AS review_id,
    u.name AS nama_pengguna,
    pa.name AS target_pathway,
    cr.created_at,
    cr.average_score,
    cr.feedback
FROM cv_reviews cr
JOIN users u
    ON cr.user_id = u.id
JOIN pathways pa
    ON cr.pathway_id = pa.id
ORDER BY cr.created_at DESC, cr.id DESC;

-- 7. Pertanyaan bisnis: Menampilkan skill dan status progres
--    pengguna pada setiap jalur karier yang diikutinya.
-- Halaman/Fitur: Progres Belajar (F2 dan F4).
-- Teknik: JOIN lima tabel.
-- Jumlah hasil pengujian: 6 baris (pengguna demo ID 1).
SELECT
    u.name AS nama_pengguna,
    pa.name AS nama_pathway,
    ps.name AS nama_skill,
    CASE
        WHEN usp.is_completed = TRUE THEN 'Selesai'
        ELSE 'Belum selesai'
    END AS status_skill,
    usp.completed_at
FROM users u
JOIN user_pathways up
    ON u.id = up.user_id
JOIN pathways pa
    ON up.pathway_id = pa.id
JOIN user_pathway_skill_progress usp
    ON up.id = usp.user_pathway_id
JOIN pathway_skills ps
    ON usp.pathway_skill_id = ps.id
    AND ps.pathway_id = pa.id
WHERE u.id = 1
ORDER BY pa.name ASC, ps.sort_order ASC;
