-- 02_data.sql - Data contoh EduPath IT
-- DATA DEMONSTRASI (dummy).
-- Akun demo dengan password_hash: EduPathDemo!2026
-- Hash ini hanya untuk pengujian lokal.

USE edupath_it;

START TRANSACTION;

-- 1. USERS (6 baris)
-- password_hash adalah hasil PHP password_hash() untuk password demo.
-- Satu akun contoh menggunakan google_sub untuk menguji login Google.
INSERT INTO users
    (id, name, email, password_hash, role, created_at, google_sub)
VALUES
    (1, 'Alya Pratama', 'alya@example.test', '$2y$12$HNMkbq0Wh4WhQeExo/wjxOqFqmqxvusBEqk6jgav7o70wRfAVI4yW', 'user',  '2026-10-01 09:00:00', NULL),
    (2, 'Bima Saputra', 'bima@example.test', '$2y$12$HNMkbq0Wh4WhQeExo/wjxOqFqmqxvusBEqk6jgav7o70wRfAVI4yW', 'user',  '2026-10-02 10:00:00', NULL),
    (3, 'Citra Maharani', 'citra@example.test', '$2y$12$HNMkbq0Wh4WhQeExo/wjxOqFqmqxvusBEqk6jgav7o70wRfAVI4yW', 'user',  '2026-10-03 11:00:00', NULL),
    (4, 'Daffa Ramadhan', 'daffa@example.test', '$2y$12$HNMkbq0Wh4WhQeExo/wjxOqFqmqxvusBEqk6jgav7o70wRfAVI4yW', 'user',  '2026-10-04 12:00:00', NULL),
    (5, 'Admin EduPath', 'admin@example.test', '$2y$12$HNMkbq0Wh4WhQeExo/wjxOqFqmqxvusBEqk6jgav7o70wRfAVI4yW', 'admin', '2026-10-01 08:00:00', NULL),
    (6, 'Eka Lestari', 'eka@example.test', NULL, 'user', '2026-10-06 13:00:00', 'demo-google-sub-006');

-- 2. PATHWAYS (10 baris)
INSERT INTO pathways
    (id, name, slug, description, is_active, source_url)
VALUES
    (1, 'Frontend Developer', 'frontend-developer', 'Mempelajari pembuatan antarmuka website yang responsif dan interaktif.', TRUE, 'https://example.com/pathways/frontend'),
    (2, 'Backend Developer', 'backend-developer', 'Mempelajari logika server, API, autentikasi, dan pengelolaan database.', TRUE, 'https://example.com/pathways/backend'),
    (3, 'Full Stack Developer', 'full-stack-developer', 'Mempelajari pengembangan aplikasi web dari sisi frontend hingga backend.', TRUE, 'https://example.com/pathways/fullstack'),
    (4, 'Data Analyst', 'data-analyst', 'Mempelajari pengolahan, analisis, dan penyajian data untuk mendukung keputusan.', TRUE, 'https://example.com/pathways/data-analyst'),
    (5, 'Data Scientist', 'data-scientist', 'Mempelajari statistika, pemrograman, dan pemodelan untuk memperoleh insight dari data.', TRUE, 'https://example.com/pathways/data-scientist'),
    (6, 'Machine Learning Engineer', 'machine-learning-engineer', 'Mempelajari pembangunan, evaluasi, dan penerapan model machine learning.', TRUE, 'https://example.com/pathways/machine-learning'),
    (7, 'Cybersecurity Analyst', 'cybersecurity-analyst', 'Mempelajari dasar keamanan sistem, jaringan, dan analisis ancaman.', TRUE, 'https://example.com/pathways/cybersecurity'),
    (8, 'UI/UX Designer', 'ui-ux-designer', 'Mempelajari riset pengguna, perancangan antarmuka, dan pengujian pengalaman pengguna.', TRUE, 'https://example.com/pathways/uiux'),
    (9, 'Cloud Engineer', 'cloud-engineer', 'Mempelajari layanan cloud, deployment, dan pengelolaan infrastruktur.', TRUE, 'https://example.com/pathways/cloud'),
    (10, 'Network Engineer', 'network-engineer', 'Mempelajari konsep jaringan komputer, konfigurasi, dan troubleshooting jaringan.', TRUE, 'https://example.com/pathways/network');

-- 3. PROGRAMS (10 baris)
-- Program nomor 10 sengaja tidak dihubungkan ke pathway mana pun
-- agar query LEFT JOIN ... IS NULL memiliki hasil.
-- Ada beberapa kolom NULL sebagai contoh data yang belum ada.
INSERT INTO programs
    (id, title, provider_name, category, description, mode, location,
     deadline, source_url, registration_url, is_active, created_by,
     fee_type, fee_amount, fee_currency, duration_label, schedule_type,
     registration_status, requirements, verified_at)
VALUES
    (1, 'Web Development Fundamental', 'TechGrow Academy', 'Bootcamp', 'Program demonstrasi untuk mempelajari dasar pengembangan website.', 'online', NULL, '2027-01-20', 'https://example.com/programs/web-fundamental', 'https://example.com/register/web-fundamental', TRUE, 5, 'free', 0.00, NULL, '8 minggu', 'scheduled', 'open', 'Memiliki laptop dan koneksi internet.', '2026-11-25 09:00:00'),
    (2, 'Beasiswa Data dan Analitik', 'Nusa Digital Foundation', 'Beasiswa', 'Contoh program beasiswa pelatihan data dan analitik.', 'online', NULL, '2027-02-10', 'https://example.com/programs/beasiswa-data', 'https://example.com/register/beasiswa-data', TRUE, 5, 'free', 0.00, NULL, '12 minggu', 'scheduled', 'upcoming', 'Mahasiswa aktif; dokumen persyaratan mengikuti ketentuan contoh.', '2026-11-24 10:00:00'),
    (3, 'UI/UX Design Class', 'Kreasi Digital Lab', 'Pelatihan', 'Pelatihan demonstrasi mengenai proses desain UI/UX.', 'hybrid', 'Yogyakarta', '2027-01-15', 'https://example.com/programs/uiux-class', 'https://example.com/register/uiux-class', TRUE, 5, 'paid', 450000.00, 'IDR', '6 minggu', 'scheduled', 'open', 'Tidak ada persyaratan khusus untuk data demonstrasi.', '2026-11-23 11:00:00'),
    (4, 'Cybersecurity Starter', 'SecurePath Institute', 'Bootcamp', 'Contoh pembelajaran dasar keamanan siber dan jaringan.', 'online', NULL, NULL, 'https://example.com/programs/cyber-starter', NULL, TRUE, 5, 'unknown', NULL, NULL, '4 minggu', 'self_paced', 'unknown', NULL, NULL),
    (5, 'Cloud Computing Essentials', 'CloudPath Learning', 'Pelatihan', 'Materi demonstrasi pengenalan komputasi awan.', 'online', NULL, '2027-03-01', 'https://example.com/programs/cloud-essentials', 'https://example.com/register/cloud-essentials', TRUE, 5, 'paid', 750000.00, 'IDR', '5 minggu', 'scheduled', 'upcoming', 'Memahami dasar penggunaan komputer.', '2026-11-22 08:30:00'),
    (6, 'Data Science with Python', 'DataWorks Academy', 'Bootcamp', 'Contoh program belajar analisis data dan pengantar machine learning.', 'hybrid', 'Bandung', '2027-02-18', 'https://example.com/programs/data-science-python', 'https://example.com/register/data-science-python', TRUE, 5, 'paid', 1250000.00, 'IDR', '10 minggu', 'scheduled', 'open', 'Memahami dasar pemrograman menjadi nilai tambah.', '2026-11-26 14:00:00'),
    (7, 'PHP and MySQL Backend', 'CodeLabs Indonesia', 'Bootcamp', 'Contoh program pengembangan aplikasi backend dengan PHP dan MySQL.', 'online', NULL, '2027-01-28', 'https://example.com/programs/php-mysql-backend', 'https://example.com/register/php-mysql-backend', TRUE, 5, 'free', 0.00, NULL, '7 minggu', 'scheduled', 'open', 'Memiliki laptop.', '2026-11-26 15:00:00'),
    (8, 'Machine Learning Introduction', 'AI Learning Space', 'Pelatihan', 'Program demonstrasi pengenalan konsep dan model machine learning.', 'online', NULL, NULL, 'https://example.com/programs/ml-introduction', NULL, TRUE, 5, 'unknown', NULL, NULL, 'Mandiri', 'self_paced', 'unknown', NULL, NULL),
    (9, 'Network Administration Basics', 'NetSkill Center', 'Pelatihan', 'Contoh pelatihan administrasi dan troubleshooting jaringan komputer.', 'offline', 'Sleman', '2027-02-05', 'https://example.com/programs/network-admin', 'https://example.com/register/network-admin', TRUE, 5, 'paid', 300000.00, 'IDR', '3 minggu', 'scheduled', 'upcoming', 'Memahami dasar penggunaan komputer.', '2026-11-21 13:00:00'),
    (10, 'General IT Career Webinar', 'EduPath Demo Partner', 'Pelatihan', 'Contoh webinar umum yang belum dipetakan ke jalur karier tertentu.', 'online', NULL, '2027-01-10', 'https://example.com/programs/general-it-webinar', 'https://example.com/register/general-it-webinar', TRUE, NULL, 'free', 0.00, NULL, '1 hari', 'scheduled', 'open', NULL, NULL);

-- 4. PATHWAY_SKILLS (30 baris; 3 skill per pathway)
INSERT INTO pathway_skills
    (id, pathway_id, name, description, sort_order, resource_url)
VALUES
    (1, 1, 'HTML', 'Menyusun struktur halaman website.', 1, 'https://example.com/learn/html'),
    (2, 1, 'CSS', 'Mengatur tampilan dan layout halaman website.', 2, 'https://example.com/learn/css'),
    (3, 1, 'JavaScript', 'Menambahkan interaksi pada halaman website.', 3, 'https://example.com/learn/javascript'),
    (4, 2, 'Dasar Pemrograman', 'Memahami variabel, percabangan, perulangan, dan fungsi.', 1, 'https://example.com/learn/programming'),
    (5, 2, 'SQL dan Database', 'Membuat query dan mengelola basis data relasional.', 2, 'https://example.com/learn/sql'),
    (6, 2, 'PHP dan REST API', 'Membangun logika server dan endpoint API sederhana.', 3, 'https://example.com/learn/php-api'),
    (7, 3, 'HTML dan CSS', 'Membangun struktur dan tampilan website.', 1, 'https://example.com/learn/html-css'),
    (8, 3, 'JavaScript', 'Membuat antarmuka web yang interaktif.', 2, 'https://example.com/learn/javascript'),
    (9, 3, 'Backend dan MySQL', 'Menghubungkan aplikasi dengan server dan database.', 3, 'https://example.com/learn/backend-mysql'),
    (10, 4, 'Spreadsheet', 'Membersihkan dan mengolah data tabular.', 1, 'https://example.com/learn/spreadsheet'),
    (11, 4, 'SQL', 'Mengambil dan merangkum data dari database.', 2, 'https://example.com/learn/sql'),
    (12, 4, 'Visualisasi Data', 'Menyajikan data dalam grafik dan dashboard.', 3, 'https://example.com/learn/data-visualization'),
    (13, 5, 'Statistika', 'Memahami konsep statistika untuk analisis data.', 1, 'https://example.com/learn/statistics'),
    (14, 5, 'Python untuk Data', 'Mengolah data menggunakan Python.', 2, 'https://example.com/learn/python-data'),
    (15, 5, 'Machine Learning Dasar', 'Mengenal pemodelan dan evaluasi machine learning.', 3, 'https://example.com/learn/ml-basics'),
    (16, 6, 'Python', 'Menggunakan Python untuk pengembangan model.', 1, 'https://example.com/learn/python'),
    (17, 6, 'Aljabar Linear', 'Memahami konsep matematika yang digunakan dalam model.', 2, 'https://example.com/learn/linear-algebra'),
    (18, 6, 'Scikit-learn', 'Melatih dan mengevaluasi model machine learning.', 3, 'https://example.com/learn/scikit-learn'),
    (19, 7, 'Dasar Jaringan', 'Memahami konsep komunikasi dan protokol jaringan.', 1, 'https://example.com/learn/networking'),
    (20, 7, 'Linux', 'Menggunakan perintah dasar dan mengelola sistem Linux.', 2, 'https://example.com/learn/linux'),
    (21, 7, 'Keamanan Sistem', 'Mengenal ancaman, kerentanan, dan kontrol keamanan.', 3, 'https://example.com/learn/security'),
    (22, 8, 'Prinsip Desain', 'Memahami prinsip visual dan hierarki informasi.', 1, 'https://example.com/learn/design'),
    (23, 8, 'Figma', 'Membuat wireframe dan desain antarmuka.', 2, 'https://example.com/learn/figma'),
    (24, 8, 'Prototyping', 'Membuat prototipe dan menguji alur pengguna.', 3, 'https://example.com/learn/prototyping'),
    (25, 9, 'Cloud Fundamentals', 'Memahami konsep layanan dan infrastruktur cloud.', 1, 'https://example.com/learn/cloud'),
    (26, 9, 'Linux dan Deployment', 'Menjalankan aplikasi pada lingkungan server.', 2, 'https://example.com/learn/deployment'),
    (27, 9, 'Cloud Security', 'Memahami keamanan dasar pada layanan cloud.', 3, 'https://example.com/learn/cloud-security'),
    (28, 10, 'TCP/IP', 'Memahami model komunikasi dan pengalamatan jaringan.', 1, 'https://example.com/learn/tcp-ip'),
    (29, 10, 'Routing dan Switching', 'Memahami konfigurasi dan pengelolaan perangkat jaringan.', 2, 'https://example.com/learn/routing-switching'),
    (30, 10, 'Network Troubleshooting', 'Menganalisis dan menangani gangguan jaringan.', 3, NULL);

-- 5. PROGRAM_PATHWAYS (13 baris; tabel jembatan)
-- Program id 10 sengaja tidak punya pasangan.
INSERT INTO program_pathways (program_id, pathway_id, relevance_note)
VALUES
    (1, 1, 'Materi dasar frontend.'),
    (1, 3, 'Pengenalan pengembangan web menyeluruh.'),
    (2, 4, 'Berfokus pada analisis data.'),
    (2, 5, 'Memuat pengantar data science.'),
    (3, 8, 'Berhubungan dengan desain pengalaman pengguna.'),
    (4, 7, 'Berhubungan dengan keamanan sistem.'),
    (5, 9, 'Berfokus pada komputasi awan.'),
    (6, 5, 'Berhubungan dengan pengolahan dan pemodelan data.'),
    (6, 6, 'Memuat pengantar machine learning.'),
    (7, 2, 'Berfokus pada pengembangan backend.'),
    (7, 3, 'Mendukung pengembangan full stack.'),
    (8, 6, 'Berfokus pada pengenalan machine learning.'),
    (9, 10, 'Berfokus pada administrasi jaringan.');

-- 6. USER_PATHWAYS (10 baris; relasi pengguna dengan pathway)
INSERT INTO user_pathways (id, user_id, pathway_id, started_at, status)
VALUES
    (1, 1, 2, '2026-10-05 09:00:00', 'in_progress'),
    (2, 1, 3, '2026-10-08 10:00:00', 'in_progress'),
    (3, 2, 4, '2026-10-10 08:30:00', 'in_progress'),
    (4, 2, 5, '2026-10-12 13:00:00', 'in_progress'),
    (5, 3, 8, '2026-10-15 09:30:00', 'completed'),
    (6, 3, 1, '2026-10-17 14:00:00', 'in_progress'),
    (7, 4, 7, '2026-10-20 08:00:00', 'in_progress'),
    (8, 4, 9, '2026-10-22 11:00:00', 'in_progress'),
    (9, 6, 10, '2026-10-25 10:00:00', 'in_progress'),
    (10, 6, 6, '2026-10-27 15:00:00', 'in_progress');

-- 7. USER_PATHWAY_SKILL_PROGRESS (30 baris; tabel penghubung)
-- completed_at NULL untuk skill yang belum selesai.
INSERT INTO user_pathway_skill_progress
    (id, user_pathway_id, pathway_skill_id, is_completed, completed_at)
VALUES
    (1, 1, 4, TRUE,  '2026-10-07 10:00:00'),
    (2, 1, 5, TRUE,  '2026-10-09 11:00:00'),
    (3, 1, 6, FALSE, NULL),
    (4, 2, 7, TRUE,  '2026-10-10 09:00:00'),
    (5, 2, 8, FALSE, NULL),
    (6, 2, 9, FALSE, NULL),
    (7, 3, 10, TRUE, '2026-10-13 12:00:00'),
    (8, 3, 11, FALSE, NULL),
    (9, 3, 12, FALSE, NULL),
    (10, 4, 13, TRUE, '2026-10-14 14:00:00'),
    (11, 4, 14, FALSE, NULL),
    (12, 4, 15, FALSE, NULL),
    (13, 5, 22, TRUE, '2026-10-16 10:00:00'),
    (14, 5, 23, TRUE, '2026-10-17 10:00:00'),
    (15, 5, 24, TRUE, '2026-10-18 10:00:00'),
    (16, 6, 1, TRUE,  '2026-10-18 11:00:00'),
    (17, 6, 2, FALSE, NULL),
    (18, 6, 3, FALSE, NULL),
    (19, 7, 19, TRUE, '2026-10-21 09:00:00'),
    (20, 7, 20, FALSE, NULL),
    (21, 7, 21, FALSE, NULL),
    (22, 8, 25, TRUE, '2026-10-23 09:00:00'),
    (23, 8, 26, FALSE, NULL),
    (24, 8, 27, FALSE, NULL),
    (25, 9, 28, TRUE, '2026-10-26 09:00:00'),
    (26, 9, 29, FALSE, NULL),
    (27, 9, 30, FALSE, NULL),
    (28, 10, 16, TRUE, '2026-10-28 09:00:00'),
    (29, 10, 17, FALSE, NULL),
    (30, 10, 18, FALSE, NULL);

-- 8. CV_REVIEWS (6 baris)
-- Maksimal 5 review per user sesuai trigger pada 01_skema.sql.
-- Feedback disimpan sebagai JSON object; file CV tidak disimpan.
INSERT INTO cv_reviews
    (id, user_id, pathway_id, created_at, score_1, score_2, score_3, feedback)
VALUES
    (1, 1, 2, '2026-10-11 10:00:00', 78, 82, 75,
     JSON_OBJECT('summary', 'Contoh hasil review CV backend.', 'strengths', JSON_ARRAY('Struktur pengalaman jelas', 'Memuat proyek akademik'), 'improvements', JSON_ARRAY('Tambahkan tautan proyek', 'Perjelas dampak hasil proyek'))),
    (2, 1, 3, '2026-10-19 14:30:00', 84, 80, NULL,
     JSON_OBJECT('summary', 'Contoh review kedua untuk pengguna yang sama.', 'strengths', JSON_ARRAY('Dasar web tercantum'), 'improvements', JSON_ARRAY('Tambahkan pengalaman frontend'))),
    (3, 2, 4, '2026-10-21 09:15:00', 72, 76, 80,
     JSON_OBJECT('summary', 'Contoh hasil review CV data analyst.', 'strengths', JSON_ARRAY('Pengalaman organisasi'), 'improvements', JSON_ARRAY('Cantumkan proyek analisis data'))),
    (4, 3, 8, '2026-10-24 13:20:00', 88, 85, 90,
     JSON_OBJECT('summary', 'Contoh hasil review CV UI UX.', 'strengths', JSON_ARRAY('Portofolio desain disebutkan', 'Pengalaman kolaborasi'), 'improvements', JSON_ARRAY('Tambahkan studi kasus desain'))),
    (5, 4, 7, '2026-10-28 16:00:00', 69, NULL, NULL,
     JSON_OBJECT('summary', 'Contoh review awal CV cybersecurity.', 'strengths', JSON_ARRAY('Memiliki dasar jaringan'), 'improvements', JSON_ARRAY('Tambahkan praktik keamanan sistem'))),
    (6, 6, 10, '2026-10-30 11:45:00', 81, 79, 83,
     JSON_OBJECT('summary', 'Contoh review CV network engineer.', 'strengths', JSON_ARRAY('Memuat pengalaman praktikum'), 'improvements', JSON_ARRAY('Jelaskan konfigurasi jaringan yang pernah dilakukan')));

-- 9. PROGRAM_CANDIDATES (5 baris)
-- Menggambarkan antrean calon data program yang dikumpulkan AI Agent.
-- source_key dibuat dengan SHA2 supaya menghasilkan 32 byte untuk BINARY(32).
INSERT INTO program_candidates
    (id, source_key, source_url, program_id, proposed_data, status,
     discovered_at, last_seen_at, reviewed_by, reviewed_at)
VALUES
    (1, UNHEX(SHA2('edupath-candidate-001', 256)), 'https://example.com/discovered/program-001', NULL,
     JSON_OBJECT('title', 'Intro to Data Engineering', 'provider_name', 'Demo Data Institute', 'category', 'Pelatihan', 'mode', 'online'),
     'pending', '2026-11-20 09:00:00', '2026-11-29 09:00:00', NULL, NULL),
    (2, UNHEX(SHA2('edupath-candidate-002', 256)), 'https://example.com/discovered/program-002', 1,
     JSON_OBJECT('title', 'Web Development Fundamental', 'provider_name', 'TechGrow Academy', 'category', 'Bootcamp', 'mode', 'online'),
     'approved', '2026-11-21 10:00:00', '2026-11-28 10:00:00', 5, '2026-11-28 13:00:00'),
    (3, UNHEX(SHA2('edupath-candidate-003', 256)), 'https://example.com/discovered/program-003', NULL,
     JSON_OBJECT('title', 'Unverified Scholarship Offer', 'provider_name', 'Unknown Provider', 'category', 'Beasiswa', 'mode', 'online'),
     'rejected', '2026-11-22 11:00:00', '2026-11-27 11:00:00', 5, '2026-11-27 15:00:00'),
    (4, UNHEX(SHA2('edupath-candidate-004', 256)), 'https://example.com/discovered/program-004', 4,
     JSON_OBJECT('title', 'Cybersecurity Starter', 'provider_name', 'SecurePath Institute', 'category', 'Bootcamp', 'mode', 'online'),
     'approved', '2026-11-23 12:00:00', '2026-11-28 12:00:00', 5, '2026-11-28 16:00:00'),
    (5, UNHEX(SHA2('edupath-candidate-005', 256)), 'https://example.com/discovered/program-005', NULL,
     JSON_OBJECT('title', 'Cloud Fundamentals Workshop', 'provider_name', 'Demo Cloud Group', 'category', 'Pelatihan', 'mode', 'hybrid'),
     'pending', '2026-11-25 14:00:00', '2026-11-30 14:00:00', NULL, NULL);

COMMIT;

-- Verifikasi jumlah baris seluruh tabel
-- Jalankan bagian SELECT ini setelah COMMIT.
SELECT 'users' AS nama_tabel, COUNT(*) AS jumlah_baris FROM users
UNION ALL SELECT 'programs', COUNT(*) FROM programs
UNION ALL SELECT 'pathways', COUNT(*) FROM pathways
UNION ALL SELECT 'pathway_skills', COUNT(*) FROM pathway_skills
UNION ALL SELECT 'user_pathways', COUNT(*) FROM user_pathways
UNION ALL SELECT 'user_pathway_skill_progress', COUNT(*) FROM user_pathway_skill_progress
UNION ALL SELECT 'program_pathways', COUNT(*) FROM program_pathways
UNION ALL SELECT 'cv_reviews', COUNT(*) FROM cv_reviews
UNION ALL SELECT 'program_candidates', COUNT(*) FROM program_candidates;
