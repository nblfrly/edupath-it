SET NAMES utf8mb4;

CREATE TEMPORARY TABLE roadmap_content (
    slug VARCHAR(170) NOT NULL,
    position_no INT NOT NULL,
    topic VARCHAR(150) NOT NULL,
    exercise TEXT NOT NULL,
    url VARCHAR(500) NOT NULL,
    PRIMARY KEY (slug, topic)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO roadmap_content VALUES
    ('full-stack-developer', 1, 'HTML dan CSS',
     'Buat formulir pencarian dengan label, lalu sesuaikan tata letaknya untuk ponsel.',
     'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content'),
    ('full-stack-developer', 2, 'JavaScript',
     'Baca input pencarian dan tampilkan hasil tanpa memuat ulang halaman.',
     'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting'),
    ('full-stack-developer', 3, 'Git',
     'Simpan perubahan formulir di cabang terpisah dan gabungkan setelah diperiksa.',
     'https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging'),
    ('full-stack-developer', 4, 'Komponen Vue',
     'Pisahkan formulir dan daftar hasil. Kirim data lewat props dan event.',
     'https://vuejs.org/guide/essentials/component-basics.html'),
    ('full-stack-developer', 5, 'HTTP',
     'Catat metode, status dan isi respons saat membuka detail produk.',
     'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview'),
    ('full-stack-developer', 6, 'Backend dan MySQL',
     'Hubungkan PHP ke MySQL lewat PDO dan ambil produk dengan parameter ID.',
     'https://www.php.net/manual/en/pdo.prepared-statements.php'),
    ('full-stack-developer', 7, 'Relasi data',
     'Hubungkan tabel produk dan kategori dengan foreign key lalu tampilkan hasil JOIN.',
     'https://dev.mysql.com/doc/refman/8.4/en/join.html'),
    ('full-stack-developer', 8, 'Integrasi API',
     'Hubungkan pencarian ke API. Tampilkan keadaan memuat, kosong dan gagal.',
     'https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch'),
    ('full-stack-developer', 9, 'Sesi pengguna',
     'Simpan ID pengguna di sesi server dan hapus sesi saat keluar.',
     'https://www.php.net/manual/en/book.session.php'),
    ('full-stack-developer', 10, 'Pengujian',
     'Tulis tes yang mencari produk dan membuka hasil pertama.',
     'https://playwright.dev/docs/writing-tests'),
    ('full-stack-developer', 11, 'Docker Compose',
     'Jalankan web dan basis data sebagai dua layanan dalam jaringan yang sama.',
     'https://docs.docker.com/compose/gettingstarted/'),
    ('full-stack-developer', 12, 'Rilis otomatis',
     'Buat workflow yang menjalankan tes sebelum merilis aplikasi.',
     'https://docs.github.com/en/actions/get-started/quickstart'),
    ('data-analyst', 1, 'Spreadsheet',
     'Hitung nilai penjualan per baris lalu cocokkan totalnya dengan data mentah.',
     'https://support.google.com/docs/answer/46977'),
    ('data-analyst', 2, 'Pembersihan data',
     'Samakan penulisan nama kota dan hapus baris ganda. Catat jumlah yang berubah.',
     'https://support.google.com/docs/answer/6325535'),
    ('data-analyst', 3, 'Tabel pivot',
     'Ringkas pendapatan per kota dan bulan. Cocokkan dengan jumlah transaksi.',
     'https://support.google.com/docs/answer/1272900'),
    ('data-analyst', 4, 'Statistik deskriptif',
     'Bandingkan median dan rata-rata harga saat ada satu transaksi bernilai besar.',
     'https://www.itl.nist.gov/div898/handbook/eda/section3/eda351.htm'),
    ('data-analyst', 5, 'SQL',
     'Pilih transaksi satu bulan dan urutkan berdasarkan nilai pembelian.',
     'https://www.postgresql.org/docs/current/tutorial-select.html'),
    ('data-analyst', 6, 'Menggabungkan tabel',
     'Hubungkan pelanggan dan transaksi. Periksa pelanggan yang belum pernah membeli.',
     'https://www.postgresql.org/docs/current/tutorial-join.html'),
    ('data-analyst', 7, 'Agregasi',
     'Hitung jumlah pelanggan dan rata-rata penjualan per wilayah.',
     'https://www.postgresql.org/docs/current/tutorial-agg.html'),
    ('data-analyst', 8, 'Tren bulanan',
     'Gunakan LAG untuk membandingkan omzet dengan bulan sebelumnya.',
     'https://www.postgresql.org/docs/current/tutorial-window.html'),
    ('data-analyst', 9, 'Visualisasi Data',
     'Pilih diagram batang untuk kategori dan grafik garis untuk perubahan dari waktu ke waktu.',
     'https://learn.microsoft.com/en-us/power-bi/visuals/power-bi-visualizations-overview'),
    ('data-analyst', 10, 'Model data',
     'Pisahkan fakta transaksi dari dimensi tanggal, produk dan pelanggan.',
     'https://learn.microsoft.com/en-us/power-bi/guidance/star-schema'),
    ('data-analyst', 11, 'Ukuran DAX',
     'Buat ukuran nilai pesanan rata-rata dan uji perubahan saat filter diterapkan.',
     'https://learn.microsoft.com/en-us/power-bi/transform-model/desktop-measures'),
    ('data-analyst', 12, 'Dashboard',
     'Susun ringkasan satu layar yang menjawab pertanyaan utama manajer penjualan.',
     'https://learn.microsoft.com/en-us/power-bi/create-reports/service-dashboards-design-tips'),
    ('data-scientist', 1, 'Statistika',
     'Hitung rata-rata, varians dan median pada sampel waktu pengiriman.',
     'https://docs.python.org/3/library/statistics.html'),
    ('data-scientist', 2, 'Python untuk Data',
     'Baca CSV dengan pandas lalu periksa tipe kolom dan lima baris pertama.',
     'https://pandas.pydata.org/docs/getting_started/intro_tutorials/02_read_write.html'),
    ('data-scientist', 3, 'Array NumPy',
     'Gunakan operasi vektor untuk mengubah waktu pengiriman dari menit ke jam.',
     'https://numpy.org/doc/stable/user/absolute_beginners.html'),
    ('data-scientist', 4, 'Data hilang',
     'Bandingkan jumlah baris sebelum dan setelah menangani nilai kosong.',
     'https://pandas.pydata.org/docs/user_guide/missing_data.html'),
    ('data-scientist', 5, 'Eksplorasi data',
     'Gambar histogram dan periksa distribusi durasi menurut jenis pengiriman.',
     'https://seaborn.pydata.org/tutorial/distributions.html'),
    ('data-scientist', 6, 'Korelasi',
     'Buat diagram sebar jarak dan durasi. Jelaskan keterbatasan hubungan keduanya.',
     'https://seaborn.pydata.org/tutorial/relational.html'),
    ('data-scientist', 7, 'Pengujian hipotesis',
     'Rumuskan hipotesis dua kelompok dan jelaskan asumsi uji yang digunakan.',
     'https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.ttest_ind.html'),
    ('data-scientist', 8, 'Pemisahan data',
     'Pisahkan data latih dan uji dengan seed tetap sebelum melatih model.',
     'https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.train_test_split.html'),
    ('data-scientist', 9, 'Machine Learning Dasar',
     'Latih model pertama dan bandingkan hasil dengan tebakan sederhana.',
     'https://scikit-learn.org/stable/getting_started.html'),
    ('data-scientist', 10, 'Regresi',
     'Prediksi durasi pengiriman dari jarak dengan regresi linear.',
     'https://scikit-learn.org/stable/modules/linear_model.html'),
    ('data-scientist', 11, 'Evaluasi model',
     'Bandingkan kesalahan absolut rata-rata dan kesalahan kuadrat pada data uji.',
     'https://scikit-learn.org/stable/modules/model_evaluation.html'),
    ('data-scientist', 12, 'Interpretasi fitur',
     'Ukur perubahan performa saat satu kolom diacak dan jelaskan batas interpretasinya.',
     'https://scikit-learn.org/stable/modules/permutation_importance.html'),
    ('machine-learning-engineer', 1, 'Python',
     'Buat fungsi untuk memeriksa format data dan menangani masukan kosong.',
     'https://docs.python.org/3/tutorial/controlflow.html'),
    ('machine-learning-engineer', 2, 'Aljabar Linear',
     'Hitung hasil perkalian matriks fitur dengan vektor bobot. Periksa dimensinya.',
     'https://numpy.org/doc/stable/reference/generated/numpy.matmul.html'),
    ('machine-learning-engineer', 3, 'Persiapan fitur',
     'Bandingkan distribusi fitur numerik sebelum dan setelah standardisasi.',
     'https://scikit-learn.org/stable/modules/preprocessing.html'),
    ('machine-learning-engineer', 4, 'Scikit-learn',
     'Latih klasifikator sederhana dan prediksi kelas beberapa sampel baru.',
     'https://scikit-learn.org/stable/getting_started.html'),
    ('machine-learning-engineer', 5, 'Pipeline',
     'Gabungkan transformasi dan model agar pelatihan dan prediksi memakai langkah yang sama.',
     'https://scikit-learn.org/stable/modules/compose.html'),
    ('machine-learning-engineer', 6, 'Validasi silang',
     'Ukur rata-rata skor dan variasinya pada lima lipatan data.',
     'https://scikit-learn.org/stable/modules/cross_validation.html'),
    ('machine-learning-engineer', 7, 'Pencarian parameter',
     'Batasi ruang pencarian dan bandingkan hasil dengan model awal.',
     'https://scikit-learn.org/stable/modules/grid_search.html'),
    ('machine-learning-engineer', 8, 'Evaluasi klasifikasi',
     'Baca confusion matrix dan pilih metrik sesuai dampak kesalahan prediksi.',
     'https://scikit-learn.org/stable/modules/generated/sklearn.metrics.confusion_matrix.html'),
    ('machine-learning-engineer', 9, 'Pelacakan eksperimen',
     'Catat parameter, skor dan versi model untuk dua eksperimen.',
     'https://mlflow.org/docs/latest/ml/tracking/'),
    ('machine-learning-engineer', 10, 'Penyimpanan model',
     'Simpan model buatan sendiri dan pastikan hasil prediksi sama setelah dimuat ulang.',
     'https://scikit-learn.org/stable/model_persistence.html'),
    ('machine-learning-engineer', 11, 'API prediksi',
     'Definisikan tipe input untuk satu endpoint dan uji respons saat kolom kurang.',
     'https://fastapi.tiangolo.com/tutorial/body/'),
    ('machine-learning-engineer', 12, 'Pemantauan model',
     'Tentukan metrik pemantauan dan kapan model perlu dilatih ulang.',
     'https://developers.google.com/machine-learning/crash-course/production-ml-systems/monitoring?hl=en'),
    ('ui-ux-designer', 1, 'Prinsip Desain',
     'Bandingkan dua formulir berdasarkan konsistensi, umpan balik dan pencegahan kesalahan.',
     'https://www.nngroup.com/articles/ten-usability-heuristics/'),
    ('ui-ux-designer', 2, 'Riset pengguna',
     'Tulis lima pertanyaan terbuka untuk memahami cara mahasiswa memilih kelas.',
     'https://www.nngroup.com/articles/user-interviews/'),
    ('ui-ux-designer', 3, 'Perjalanan pengguna',
     'Petakan langkah dari mencari program sampai mendaftar. Tandai titik kebingungan.',
     'https://www.nngroup.com/articles/journey-mapping-101/'),
    ('ui-ux-designer', 4, 'Arsitektur informasi',
     'Kelompokkan isi katalog dan uji nama kategori melalui card sorting.',
     'https://www.nngroup.com/articles/card-sorting-definition/'),
    ('ui-ux-designer', 5, 'Wireframe',
     'Sketsa layar daftar dan detail tanpa warna untuk memeriksa urutan informasi.',
     'https://www.nngroup.com/articles/ux-prototype-hi-lo-fidelity/'),
    ('ui-ux-designer', 6, 'Figma',
     'Buat frame desktop dan ponsel lalu susun lapisan sesuai fungsi.',
     'https://help.figma.com/hc/en-us/articles/360041539473-Frames-in-Figma-Design'),
    ('ui-ux-designer', 7, 'Auto layout',
     'Buat kartu yang menyesuaikan tinggi saat judul berganti menjadi dua baris.',
     'https://help.figma.com/hc/en-us/articles/360040451373-Guide-to-auto-layout-in-Figma'),
    ('ui-ux-designer', 8, 'Komponen',
     'Buat tombol utama dan gunakan ulang pada dua layar.',
     'https://help.figma.com/hc/en-us/articles/360038662654-Guide-to-components-in-Figma'),
    ('ui-ux-designer', 9, 'Prototyping',
     'Hubungkan halaman katalog, detail dan konfirmasi dalam prototipe interaktif.',
     'https://help.figma.com/hc/en-us/articles/360040314193-Guide-to-prototyping-in-Figma'),
    ('ui-ux-designer', 10, 'Aksesibilitas',
     'Periksa kontras teks, label formulir dan indikator fokus.',
     'https://www.w3.org/WAI/tips/designing/'),
    ('ui-ux-designer', 11, 'Uji kegunaan',
     'Minta pengguna mencari satu kelas tanpa petunjuk. Catat hambatan yang terjadi.',
     'https://www.nngroup.com/articles/usability-testing-101/'),
    ('ui-ux-designer', 12, 'Serah terima desain',
     'Tuliskan ukuran, jarak, kondisi kosong dan perilaku setiap kontrol untuk pengembang.',
     'https://help.figma.com/hc/en-us/articles/15023124644247-Guide-to-Dev-Mode-in-Figma'),
    ('cloud-engineer', 1, 'Cloud Fundamentals',
     'Bandingkan layanan komputasi, penyimpanan dan basis data untuk aplikasi katalog.',
     'https://aws.amazon.com/what-is-cloud-computing/'),
    ('cloud-engineer', 2, 'Region dan zona',
     'Pilih wilayah layanan berdasarkan lokasi pengguna dan kebutuhan ketersediaan.',
     'https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/using-regions-availability-zones.html'),
    ('cloud-engineer', 3, 'Linux dan Deployment',
     'Jalankan aplikasi contoh di Linux lokal lalu periksa status layanannya.',
     'https://ubuntu.com/server/docs/'),
    ('cloud-engineer', 4, 'Mesin virtual',
     'Bandingkan dua tipe instans berdasarkan kebutuhan CPU dan memori aplikasi.',
     'https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/instance-types.html'),
    ('cloud-engineer', 5, 'Jaringan virtual',
     'Gambar VPC dengan subnet publik dan privat untuk web serta basis data.',
     'https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html'),
    ('cloud-engineer', 6, 'Penyimpanan objek',
     'Rancang struktur bucket privat dan aturan penyimpanan aset lama.',
     'https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html'),
    ('cloud-engineer', 7, 'Basis data terkelola',
     'Pilih jenis basis data dan jelaskan jadwal pencadangan yang diperlukan.',
     'https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Welcome.html'),
    ('cloud-engineer', 8, 'Cloud Security',
     'Pisahkan tanggung jawab keamanan penyedia dan pengguna layanan.',
     'https://aws.amazon.com/compliance/shared-responsibility-model/'),
    ('cloud-engineer', 9, 'Hak akses IAM',
     'Tentukan hak minimum aplikasi untuk membaca aset miliknya.',
     'https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html'),
    ('cloud-engineer', 10, 'Infrastruktur sebagai kode',
     'Baca templat contoh dan tandai sumber daya yang akan dibuat tanpa menjalankannya.',
     'https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/Welcome.html'),
    ('cloud-engineer', 11, 'Pemantauan',
     'Rancang alarm penggunaan CPU dan tuliskan tindakan saat ambang terlewati.',
     'https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/WhatIsCloudWatch.html'),
    ('cloud-engineer', 12, 'Anggaran layanan',
     'Buat estimasi biaya bulanan beserta ambang peringatan anggaran.',
     'https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html'),
    ('network-engineer', 1, 'TCP/IP',
     'Gambarkan perjalanan data antara dua perangkat pada jaringan lokal.',
     'https://learn.microsoft.com/en-us/training/modules/network-fundamentals/'),
    ('network-engineer', 2, 'Model OSI',
     'Petakan contoh perangkat dan protokol ke lapisan OSI yang sesuai.',
     'https://www.ibm.com/think/topics/osi-model'),
    ('network-engineer', 3, 'Alamat IP',
     'Bandingkan alamat IPv4 dan IPv6 pada contoh konfigurasi perangkat.',
     'https://docs.aws.amazon.com/vpc/latest/userguide/vpc-ip-addressing.html'),
    ('network-engineer', 4, 'Subnet',
     'Bagi jaringan contoh menjadi dua subnet dan tentukan kapasitas masing-masing.',
     'https://docs.aws.amazon.com/vpc/latest/userguide/configure-subnets.html'),
    ('network-engineer', 5, 'Routing dan Switching',
     'Gambar alur paket dalam satu segmen dan antarsegmen. Tandai peran switch dan router.',
     'https://www.cisco.com/c/en/us/solutions/small-business/resource-center/networking/what-is-a-router.html'),
    ('network-engineer', 6, 'Ethernet',
     'Jelaskan bagaimana switch meneruskan frame berdasarkan alamat MAC.',
     'https://www.cisco.com/c/en/us/solutions/small-business/resource-center/networking/network-switch-what.html'),
    ('network-engineer', 7, 'DHCP',
     'Susun rentang alamat otomatis dan reservasi untuk printer di jaringan contoh.',
     'https://learn.microsoft.com/en-us/windows-server/networking/technologies/dhcp/dhcp-top'),
    ('network-engineer', 8, 'DNS',
     'Urutkan proses penerjemahan nama layanan ke alamat IP.',
     'https://www.ibm.com/think/topics/dns'),
    ('network-engineer', 9, 'NAT',
     'Ilustrasikan penerjemahan alamat privat saat mengakses layanan internet.',
     'https://docs.aws.amazon.com/vpc/latest/userguide/vpc-nat-gateway.html'),
    ('network-engineer', 10, 'Koneksi nirkabel',
     'Pilih lokasi titik akses berdasarkan denah kelas dan kepadatan perangkat.',
     'https://www.cisco.com/c/en/us/products/wireless/what-is-wifi.html'),
    ('network-engineer', 11, 'Pemantauan jaringan',
     'Pilih indikator latensi, kehilangan paket dan penggunaan bandwidth untuk laporan rutin.',
     'https://www.ibm.com/think/topics/network-monitoring'),
    ('network-engineer', 12, 'Network Troubleshooting',
     'Susun urutan pemeriksaan koneksi dari kabel, alamat perangkat, gateway hingga DNS pada jaringan latihan.',
     'https://support.microsoft.com/en-us/windows/fix-wi-fi-connection-issues-in-windows-9424a1f7-6a3b-65a6-4d78-7f07eee84d2c');

START TRANSACTION;

UPDATE pathways SET source_url = CASE slug
    WHEN 'full-stack-developer' THEN 'https://roadmap.sh/full-stack'
    WHEN 'data-analyst' THEN 'https://roadmap.sh/data-analyst'
    WHEN 'data-scientist' THEN 'https://roadmap.sh/ai-data-scientist'
    WHEN 'machine-learning-engineer' THEN 'https://roadmap.sh/machine-learning'
    WHEN 'ui-ux-designer' THEN 'https://roadmap.sh/ux-design'
    WHEN 'cloud-engineer' THEN 'https://roadmap.sh/aws'
    WHEN 'network-engineer' THEN 'https://roadmap.sh/network-engineer'
    ELSE source_url END
WHERE source_url IS NULL OR source_url LIKE 'https://example.com/%';

UPDATE pathway_skills s
JOIN pathways p ON p.id = s.pathway_id
JOIN roadmap_content c ON c.slug = p.slug COLLATE utf8mb4_unicode_ci
    AND c.topic = s.name COLLATE utf8mb4_unicode_ci
SET s.sort_order = c.position_no, s.description = c.exercise, s.resource_url = c.url
WHERE s.resource_url IS NULL OR s.resource_url LIKE 'https://example.com/%';

INSERT INTO pathway_skills (pathway_id, name, description, sort_order, resource_url)
SELECT p.id, c.topic, c.exercise, c.position_no, c.url
FROM roadmap_content c JOIN pathways p ON p.slug COLLATE utf8mb4_unicode_ci = c.slug
LEFT JOIN pathway_skills s ON s.pathway_id = p.id AND s.name COLLATE utf8mb4_unicode_ci = c.topic
WHERE s.id IS NULL
ORDER BY p.id, c.position_no;

UPDATE pathway_skills SET resource_url = CASE resource_url
    WHEN 'https://edu.gcfglobal.org/en/computerbasics/inside-a-computer/1/' THEN 'https://www.ibm.com/think/topics/hardware'
    WHEN 'https://edu.gcfglobal.org/en/computerbasics/understanding-operating-systems/1/' THEN 'https://www.ibm.com/think/topics/operating-systems'
    WHEN 'https://edu.gcfglobal.org/en/windowsbasics/working-with-files/1/' THEN 'https://help.gnome.org/gnome-help/files.html'
    WHEN 'https://help.gnome.org/users/gnome-help/stable/nautilus-file-properties-permissions.html.en' THEN 'https://help.gnome.org/gnome-help/nautilus-file-properties-permissions.html'
    WHEN 'https://documentation.ubuntu.com/server/how-to/security/firewalls/' THEN 'https://ubuntu.com/server/docs/how-to/security/firewalls/'
    WHEN 'https://www.cisa.gov/secure-our-world/turn-mfa' THEN 'https://www.cisa.gov/audiences/individuals-and-families/mfa'
    WHEN 'https://learn.microsoft.com/en-us/security/operations/incident-response-overview' THEN 'https://learn.microsoft.com/en-us/security/zero-trust/security-adoption-discipline-security-operations-incidents'
    WHEN 'https://help.gnome.org/users/gnome-help/stable/backup-restore.html.en' THEN 'https://help.gnome.org/gnome-help/backup-restore.html'
    WHEN 'https://web.dev/articles/vitals' THEN 'https://web.dev/articles/vitals?hl=en'
    ELSE resource_url END;

UPDATE user_pathways u
JOIN pathways p ON p.id = u.pathway_id
SET u.status = 'in_progress'
WHERE u.status = 'completed'
  AND EXISTS (SELECT 1 FROM roadmap_content c WHERE c.slug = p.slug COLLATE utf8mb4_unicode_ci)
  AND EXISTS (
      SELECT 1 FROM pathway_skills s
      LEFT JOIN user_pathway_skill_progress r ON r.pathway_skill_id = s.id
          AND r.user_pathway_id = u.id AND r.is_completed
      WHERE s.pathway_id = u.pathway_id AND r.id IS NULL
  );

UPDATE programs SET deadline = '2027-01-31'
WHERE title = 'AI Camp 2027 - Beasiswa Intensif Mahasiswa' AND deadline IS NULL
  AND source_url = 'https://www.dbs.com/spark/index/id_id/site/codingcamp/index.html';

COMMIT;
DROP TEMPORARY TABLE roadmap_content;
