SET NAMES utf8mb4;

CREATE TEMPORARY TABLE official_catalog LIKE programs;
ALTER TABLE official_catalog ADD COLUMN pathways VARCHAR(255) NOT NULL;

INSERT INTO official_catalog
    (title, provider_name, category, description, requirements, source_url, registration_url,
     fee_type, duration_label, schedule_type, registration_status, deadline, pathways)
VALUES
    ('CS50''s Web Programming with Python and JavaScript', 'Harvard CS50', 'Pelatihan',
     'Bangun aplikasi web dengan Django, SQL, dan JavaScript. Latihan mencakup autentikasi, pengujian, dan desain antarmuka.',
     'Disarankan sudah mengikuti CS50x atau memiliki pengalaman pemrograman setara.',
     'https://cs50.harvard.edu/web/', NULL,
     'free', NULL, 'self_paced', 'unknown', NULL, 'backend-developer,full-stack-developer,frontend-developer'),

    ('CS50''s Introduction to Artificial Intelligence with Python', 'Harvard CS50', 'Pelatihan',
     'Gunakan Python untuk memecahkan masalah pencarian, membuat prediksi, dan melatih model lewat proyek pemrograman.',
     'Bekal yang disarankan adalah CS50x atau pengalaman Python sekitar satu tahun.',
     'https://cs50.harvard.edu/ai/', NULL,
     'free', NULL, 'self_paced', 'unknown', NULL, 'machine-learning-engineer,data-scientist'),

    ('Fundamentals of Computer Networking', 'Microsoft Learn', 'Pelatihan',
     'Pelajari cara perangkat bertukar data, fungsi protokol jaringan, dan peran alamat IP. Modul ini juga mengenalkan DNS.',
     NULL,
     'https://learn.microsoft.com/en-us/training/modules/network-fundamentals/', NULL,
     'free', '6 unit', 'self_paced', 'unknown', NULL, 'network-engineer,cloud-engineer,cybersecurity-analyst'),

    ('Describe Cloud Computing', 'Microsoft Learn', 'Pelatihan',
     'Bandingkan cloud publik, privat, dan hibrida. Pelajari pembagian tanggung jawab antara pengguna dan penyedia layanan serta cara biaya dihitung.',
     NULL,
     'https://learn.microsoft.com/en-us/training/modules/describe-cloud-compute/', NULL,
     'free', '8 unit', 'self_paced', 'unknown', NULL, 'cloud-engineer,backend-developer'),

    ('Google UX Design Professional Certificate', 'Google via Coursera', 'Pelatihan',
     'Mulai dari riset pengguna, buat wireframe dan prototipe di Figma, lalu uji kegunaannya. Hasil proyek dapat disusun menjadi portofolio UX.',
     'Cocok untuk pemula. Periksa biaya akses sertifikat di Coursera.',
     'https://www.coursera.org/professional-certificates/google-ux-design', NULL,
     'paid', 'Sekitar 6 bulan, 10 jam per minggu', 'self_paced', 'unknown', NULL, 'ui-ux-designer'),

    ('IBM Data Science Professional Certificate', 'IBM via Coursera', 'Pelatihan',
     'Olah data dengan Python dan SQL, buat visualisasi, lalu gunakan pembelajaran mesin untuk menjawab pertanyaan dari data.',
     'Cocok untuk pemula. Periksa biaya akses sertifikat di Coursera.',
     'https://www.coursera.org/professional-certificates/ibm-data-science', NULL,
     'paid', 'Sekitar 4 bulan, 10 jam per minggu', 'self_paced', 'unknown', NULL, 'data-scientist,data-analyst,machine-learning-engineer'),

    ('Software Engineering with AI', 'RevoU', 'Bootcamp',
     'Bangun aplikasi dengan React dan Next.js, buat API dengan Flask, lalu hubungkan ke PostgreSQL. Program juga mengenalkan layanan AWS.',
     'Terbuka untuk pemula. Cek jadwal angkatan dan biaya paket di RevoU.',
     'https://www.revou.co/id/software-engineering', NULL,
     'paid', '8 bulan', 'scheduled', 'unknown', NULL, 'frontend-developer,backend-developer,full-stack-developer,cloud-engineer'),

    ('Data Analytics with AI', 'RevoU', 'Bootcamp',
     'Latih cara membersihkan data, menulis kueri SQL, dan menganalisis data dengan Python. Sajikan hasilnya sebagai visualisasi untuk keputusan bisnis.',
     'Terbuka untuk pemula. Cek jadwal angkatan dan biaya paket di RevoU.',
     'https://www.revou.co/id/data-analytics', NULL,
     'paid', '7 bulan', 'scheduled', 'unknown', NULL, 'data-analyst,data-scientist'),

    ('SheCodes Foundation untuk Perempuan Indonesia', 'SheCodes Foundation', 'Beasiswa',
     'Ajukan bantuan biaya untuk belajar pemrograman web melalui lokakarya SheCodes. Mulai dari kelas pengantar, lalu ikuti proses seleksi yayasan.',
     'Untuk perempuan yang tinggal di Indonesia, mengalami kendala finansial, dan memiliki akses komputer serta internet. Penerimaan bergantung pada seleksi.',
     'https://www.shecodesfoundation.org/indonesia', 'https://www.shecodesfoundation.org/indonesia#apply',
     'free', NULL, 'unknown', 'open', NULL, 'frontend-developer,full-stack-developer'),

    ('AI Camp 2027 - Beasiswa Intensif Mahasiswa', 'DBS Foundation dan Dicoding', 'Beasiswa',
     'Pilih jalur AI Engineer atau Data Scientist. Peserta yang lolos mengikuti pembelajaran intensif dan mengerjakan proyek akhir. Seleksi mahasiswa terpisah dari kategori SMK.',
     'Mahasiswa aktif D3, D4, atau S1 hingga Juli 2027. Selesaikan empat kelas Misi 2, ikuti tes, dan periksa syarat komitmen waktu serta rekomendasi kampus.',
     'https://www.dbs.com/spark/index/id_id/site/codingcamp/index.html', 'https://www.dicoding.com/aicamp/registration',
     'free', 'Februari - Juli 2027', 'scheduled', 'open', NULL, 'data-scientist,machine-learning-engineer,data-analyst'),

    ('CS50''s Introduction to Cybersecurity', 'Harvard CS50', 'Pelatihan',
     'Pelajari cara melindungi akun, berkas, sistem, dan perangkat lunak. Latihan membantu peserta menimbang manfaat dan konsekuensi pilihan keamanan.',
     'Tidak memerlukan pengalaman pemrograman. Materi terbuka dapat diakses gratis.',
     'https://cs50.harvard.edu/cybersecurity/', NULL,
     'free', NULL, 'self_paced', 'unknown', NULL, 'cybersecurity-analyst,network-engineer,backend-developer'),

    ('Full Stack Web Development', 'Dibimbing', 'Bootcamp',
     'Buat antarmuka dengan HTML, CSS, JavaScript, dan React. Lanjutkan dengan pengelolaan basis data, integrasi API, dan deployment.',
     'Entri ini untuk kelas online. Cek angkatan, biaya, dan pilihan kelas tatap muka di situs Dibimbing.',
     'https://dibimbing.id/layanan/bootcamp/full-stack-web-development', NULL,
     'paid', NULL, 'scheduled', 'unknown', NULL, 'full-stack-developer,frontend-developer,backend-developer'),

    ('AI Camp 2027 - Beasiswa Microlearning', 'DBS Foundation dan Dicoding', 'Beasiswa',
     'Pelajari dasar AI dan literasi keuangan lewat kelas singkat di Bitt. Selesaikan misi belajar untuk mengikuti seleksi tahap berikutnya. Batas 31 Januari berlaku untuk pendaftaran dan belajar Microlearning.',
     'Terbuka bagi WNI dari berbagai latar belakang. Siapkan akun Dicoding dan Bitt, lalu ikuti ketentuan penyelenggara.',
     'https://www.dbs.com/spark/index/id_id/site/codingcamp/index.html', 'https://www.dicoding.com/aicamp/registration',
     'free', NULL, 'self_paced', 'open', '2027-01-31', 'machine-learning-engineer,data-analyst,data-scientist');

START TRANSACTION;

-- Pertahankan riwayat kurasi dan perubahan admin.
UPDATE programs
SET is_active = FALSE
WHERE id BETWEEN 1 AND 10 AND is_active AND created_at = updated_at
  AND source_url LIKE 'https://example.com/programs/%';

DELETE c FROM official_catalog c
JOIN programs p ON p.source_url = c.source_url AND p.title = c.title;

INSERT INTO programs
    (title, provider_name, category, description, mode, requirements, source_url, registration_url,
     fee_type, fee_amount, duration_label, schedule_type, registration_status, deadline, verified_at)
SELECT title, provider_name, category, description, 'online', requirements, source_url, registration_url,
       fee_type, IF(fee_type = 'free', 0, NULL), duration_label, schedule_type,
       registration_status, deadline, '2026-12-27 18:48:00'
FROM official_catalog ORDER BY id;

INSERT INTO program_pathways (program_id, pathway_id)
SELECT p.id, r.id
FROM official_catalog c
JOIN programs p ON p.source_url = c.source_url AND p.title = c.title
JOIN pathways r ON FIND_IN_SET(r.slug, c.pathways);

COMMIT;
DROP TEMPORARY TABLE official_catalog;
