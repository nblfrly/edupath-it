CREATE TEMPORARY TABLE roadmap_topics (
    slug VARCHAR(170), seq INT, topic VARCHAR(150), summary TEXT
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO roadmap_topics VALUES
('frontend-developer', 4, 'Cara kerja browser', 'Ikuti permintaan HTTP dari URL hingga halaman ditampilkan.'),
('frontend-developer', 5, 'HTML semantik', 'Susun artikel dengan header, nav, main, dan footer.'),
('frontend-developer', 6, 'Formulir', 'Buat formulir dengan label, validasi, dan pesan kesalahan.'),
('frontend-developer', 7, 'Model kotak CSS', 'Hitung ukuran elemen dengan padding dan border.'),
('frontend-developer', 8, 'Flexbox dan Grid', 'Buat navigasi fleksibel dan galeri dua dimensi.'),
('frontend-developer', 9, 'Desain responsif', 'Sesuaikan tata letak dari layar kecil ke desktop.'),
('frontend-developer', 10, 'DOM dan event', 'Hubungkan tombol dengan perubahan isi halaman.'),
('frontend-developer', 11, 'Array dan objek', 'Filter dan urutkan daftar program berdasarkan kategori.'),
('frontend-developer', 12, 'Promise dan async', 'Tangani proses asinkron dan kegagalan jaringan.'),
('frontend-developer', 13, 'Fetch API', 'Ambil data JSON serta tampilkan status memuat, kosong, dan gagal.'),
('frontend-developer', 14, 'Git', 'Buat branch dan tinjau perubahan sebelum merge.'),
('frontend-developer', 15, 'npm dan Vite', 'Pasang dependensi dan bandingkan mode dev dengan build produksi.'),
('frontend-developer', 16, 'Komponen Vue', 'Pisahkan kartu, formulir, dan navigasi menjadi komponen.'),
('frontend-developer', 17, 'Props dan emit', 'Kirim data ke komponen anak dan terima perubahan lewat event.'),
('frontend-developer', 18, 'State reaktif', 'Gunakan ref dan computed untuk memperbarui daftar secara otomatis.'),
('frontend-developer', 19, 'Vue Router', 'Hubungkan halaman detail dengan parameter URL dan tangani 404.'),
('frontend-developer', 20, 'TypeScript', 'Definisikan tipe untuk respons API dan properti komponen.'),
('frontend-developer', 21, 'Aksesibilitas', 'Uji urutan fokus, navigasi keyboard, dan label pembaca layar.'),
('frontend-developer', 22, 'Pengujian komponen', 'Uji perubahan input serta hasil render menggunakan Vitest.'),
('frontend-developer', 23, 'Pengujian alur', 'Uji pencarian hingga halaman detail pada browser.'),
('frontend-developer', 24, 'Performa web', 'Periksa ukuran bundle dan muat halaman tambahan sesuai kebutuhan.'),
('frontend-developer', 25, 'Deployment', 'Publikasikan hasil build dan uji refresh langsung di rute detail.'),
('backend-developer', 4, 'HTTP dan DNS', 'Telusuri alur resolusi nama dan respons HTTP.'),
('backend-developer', 5, 'Git dan terminal', 'Atur repositori, branch, dan perintah untuk menjalankan proyek.'),
('backend-developer', 6, 'Struktur data', 'Pilih array atau map untuk mengelola koleksi data.'),
('backend-developer', 7, 'Penanganan error', 'Pisahkan kesalahan input dari kegagalan server.'),
('backend-developer', 8, 'Konfigurasi aplikasi', 'Pisahkan konfigurasi development dan produksi melalui environment.'),
('backend-developer', 9, 'Pemodelan relasional', 'Rancang tabel dan relasi pengguna dengan program.'),
('backend-developer', 10, 'JOIN dan agregasi', 'Hitung jumlah peserta setiap jalur memakai LEFT JOIN dan GROUP BY.'),
('backend-developer', 11, 'Indeks', 'Baca EXPLAIN untuk membandingkan rencana eksekusi query.'),
('backend-developer', 12, 'Transaksi', 'Uji rollback saat salah satu operasi penyimpanan gagal.'),
('backend-developer', 13, 'Migrasi skema', 'Tambahkan kolom tanpa menghapus data lama dan uji pemulihan.'),
('backend-developer', 14, 'Validasi request', 'Periksa tipe, panjang, dan field wajib pada JSON.'),
('backend-developer', 15, 'Autentikasi sesi', 'Bangun alur masuk dan keluar dengan sesi PHP.'),
('backend-developer', 16, 'Otorisasi', 'Batasi akses berdasarkan pemilik data dan peran akun.'),
('backend-developer', 17, 'Pagination', 'Batasi ukuran respons daftar dan stabilkan urutan hasil.'),
('backend-developer', 18, 'Dokumentasi OpenAPI', 'Dokumentasikan parameter, respons sukses, dan kesalahan API.'),
('backend-developer', 19, 'Pengujian API', 'Uji akses tanpa login, input tidak valid, dan transaksi berhasil.'),
('backend-developer', 20, 'Caching', 'Tentukan data yang boleh disimpan sementara dan kapan harus diperbarui.'),
('backend-developer', 21, 'Antrean tugas', 'Pisahkan pekerjaan lama dari permintaan HTTP.'),
('backend-developer', 22, 'Docker Compose', 'Jalankan web dan MySQL pada jaringan internal dengan volume persisten.'),
('backend-developer', 23, 'Log dan monitoring', 'Catat durasi request dan sediakan endpoint kesehatan layanan.'),
('backend-developer', 24, 'CI dan deployment', 'Jalankan pengujian otomatis sebelum merilis aplikasi.'),
('backend-developer', 25, 'Backup dan pemulihan', 'Pulihkan dump ke database terpisah dan bandingkan hasilnya.');

START TRANSACTION;
INSERT INTO pathway_skills (pathway_id, name, description, sort_order, resource_url)
SELECT p.id, t.topic, t.summary, t.seq,
    CONCAT('https://roadmap.sh/', SUBSTRING_INDEX(t.slug, '-', 1))
FROM roadmap_topics t JOIN pathways p ON p.slug=t.slug COLLATE utf8mb4_unicode_ci
WHERE NOT EXISTS (SELECT 1 FROM pathway_skills s WHERE s.pathway_id=p.id AND s.name=t.topic COLLATE utf8mb4_unicode_ci);

UPDATE user_pathways u JOIN pathways p ON p.id=u.pathway_id
SET u.status='in_progress'
WHERE p.slug IN ('frontend-developer','backend-developer') AND u.status='completed'
AND EXISTS (SELECT 1 FROM pathway_skills s WHERE s.pathway_id=p.id AND NOT EXISTS (
    SELECT 1 FROM user_pathway_skill_progress g WHERE g.user_pathway_id=u.id
    AND g.pathway_skill_id=s.id AND g.is_completed
));
COMMIT;
DROP TEMPORARY TABLE roadmap_topics;
