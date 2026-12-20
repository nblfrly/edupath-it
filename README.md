# EduPath IT

EduPath IT membantu mahasiswa menjelajahi jalur karier IT dan menemukan bootcamp, beasiswa, serta pelatihan yang relevan.

Beranda, katalog, progres, akun, riwayat CV dan pengelolaan program menggunakan API PHP dan MySQL. Data bawaan adalah data demonstrasi. Tautan contoh dari example.com disembunyikan. Admin dapat memasukkan tautan resmi penyedia melalui editor program.

Daftar dengan email untuk mencoba beranda pengguna baru. Buka Roadmap, pilih jalur dan tekan **Mulai roadmap**. Setelah memilih atau menyelesaikan topik, buka beranda untuk melanjutkan. Gunakan menu akun untuk melihat riwayat atau keluar.

Review CV membaca PDF teks maksimal 4 MB di browser. Mode lokal memakai aturan dan kata kunci. Mode Gemini mengirim teks CV dan jalur melalui PHP ke Google setelah persetujuan pengguna. Server menyimpan hingga lima hasil per akun. Gunakan PDF sintetis saat demo.

Untuk mengaktifkan Gemini, isi `GEMINI_API_KEY` di `.env` dan jalankan `docker compose up -d --no-deps web`. Model dapat diubah melalui `GEMINI_MODEL`. Jangan simpan kunci di Vue atau Git.

Untuk demo admin lokal gunakan akun admin dari [data contoh](docs/erd/02_data.sql). Jangan gunakan akun bawaan di server publik. Menghapus program mengarsipkannya dari katalog.

## Menjalankan aplikasi dengan Docker

Gunakan Docker Desktop dengan Linux containers dan Docker Compose. Jalankan perintah dari akar proyek. Untuk instalasi pertama, buat `.env` hanya jika belum ada.

```powershell
if (!(Test-Path .env)) { Copy-Item .env.example .env }
```

Isi `DB_PASSWORD` dan `MYSQL_ROOT_PASSWORD` dengan dua kata sandi berbeda. Pertahankan `DB_HOST=db`, `DB_PORT=3306` dan `DB_NAME=edupath_it` sesuai konfigurasi jaringan dan skrip SQL. Untuk volume yang sudah berisi data, gunakan kredensial awal. Mengedit `.env` saja tidak mengubah sandi di MySQL.

```powershell
docker compose config -q
docker compose up -d --build --wait
docker compose ps
```

| Alamat lokal | Fungsi |
|---|---|
| [EduPath IT](http://127.0.0.1:8080/) | Vue hasil build, termasuk [contoh jalur Cybersecurity](http://127.0.0.1:8080/jalur/cybersecurity-analyst) |
| [phpMyAdmin](http://127.0.0.1:8081/) | Masuk dengan DB_USER dan DB_PASSWORD dari .env |
| [GET /api/health](http://127.0.0.1:8080/api/health) | Status PHP tanpa membuka koneksi database |
| [GET /api/health/db](http://127.0.0.1:8080/api/health/db) | Menjalankan SELECT 1 melalui PDO |
| [Tes tabel](http://127.0.0.1:8080/db-test.php) | Diagnostik lokal untuk menghitung tabel |

Gunakan `docker compose stop` untuk menghentikan layanan dan `docker compose start` untuk menyalakannya kembali. Setelah perubahan kode web, jalankan `docker compose up -d --build --wait web`.

## Arsitektur

```text
Browser → localhost:8080 → web (Apache)
                           ├── Vue 3 + Vue Router
                           └── /api → PHP 8.4 → PDO ──┐
Browser → localhost:8081 → phpmyadmin ───────────────┤
                                                     ↓
                                           db (MySQL 8.4)
                                                     ↓
                                           edupath_mysql_data
```

[Dockerfile](Dockerfile) membangun SPA dengan Node.js 24 dan Vite. Apache menyajikan hasil build dan meneruskan rute REST ke PHP Native. [Compose](compose.yaml) mengatur tiga layanan. MySQL hanya tersedia di jaringan internal melalui `db:3306`.

| Lokasi | Tanggung jawab |
|---|---|
| [frontend/src](frontend/src) | Halaman Vue, komponen, layout, router dan layanan data |
| [frontend/src/styles](frontend/src/styles) | tokens.css untuk variabel desain, type.css untuk tipografi dan base.css untuk aturan bersama. Gaya lokal memakai scoped CSS di file Vue. |
| [backend](backend) | Satu aplikasi PHP modular. [Router](backend/routes.php) memetakan metode dan URL. Helper menangani respons JSON, sesi dan validasi. |
| [backend/config/database.php](backend/config/database.php) | Koneksi PDO sesuai environment |
| [docker/apache.conf](docker/apache.conf) | Memisahkan rute Vue, API dan aset statis |
| [database](database) dan [docs/erd](docs/erd) | Skema, migrasi, diagram dan data demonstrasi |

Kode antarmuka ada di [frontend/src](frontend/src). Vite memuat [main.js](frontend/src/main.js) melalui [frontend/index.html](frontend/index.html).

## Pengembangan dan pengujian

Untuk pengembangan frontend, jalankan Docker terlebih dahulu lalu gunakan Node.js 24 dan npm di laptop.

```powershell
npm --prefix frontend ci
npm --prefix frontend run dev
```

Buka [Vite](http://localhost:5173). Permintaan /api diteruskan ke port 8080. Gunakan terminal lain di akar proyek untuk menjalankan pengujian terhadap versi Docker.

```powershell
node tests/spa.mjs
node tests/health.mjs
```

### Demo SJK

Hentikan satu layanan setiap kali dan pulihkan sebelum pengujian berikutnya.

| Perintah | Hasil yang diharapkan | Pemulihan |
|---|---|---|
| `docker compose stop phpmyadmin` | Port 8081 tertutup. Web dan API database tetap aktif. | `docker compose start phpmyadmin` |
| `docker compose stop web` | Port 8080 tertutup. Query di phpMyAdmin masih berhasil. | `docker compose start web` |
| `docker compose stop db` | Web dan /api/health tetap 200. /api/health/db mengembalikan 503. Muat ulang halaman untuk melihat pesan gagal memuat data. | `docker compose up -d --wait db` |

Saat database berhenti, jalankan `node tests/health.mjs http://127.0.0.1:8080 --db-offline`. Setelah pulih, ulangi `node tests/health.mjs`.

Untuk menguji persistensi, simpan data uji unik di MySQL, catat nilainya, lalu jalankan `docker compose up -d --no-deps --force-recreate --wait db`. Pastikan ID container berubah dan nilai tadi masih tersedia. Hindari `docker compose down -v` karena opsi tersebut menghapus volume data.

## Latar Belakang

Mahasiswa yang ingin mengembangkan kemampuan dan mempersiapkan karier di bidang IT perlu mencari berbagai informasi dari sumber yang berbeda. Informasi mengenai bootcamp, beasiswa, pelatihan, jalur karier, dan keterampilan yang perlu dipelajari dapat tersebar di berbagai platform sehingga proses pencarian dan penentuan langkah belajar menjadi kurang praktis.

EduPath IT dirancang sebagai salah satu alternatif untuk membantu mahasiswa menemukan informasi tersebut dan merencanakan pengembangan keterampilannya dalam satu platform.

*Catatan: rumusan masalah ini merupakan identifikasi awal dan perlu divalidasi berdasarkan pembahasan MPTI serta hasil pengamatan atau wawancara pengguna.*

## Proses Bisnis

Proses bisnis utama yang diangkat dalam proyek ini adalah **pengembangan kesiapan karier mahasiswa di bidang IT**.

Rancangan awal proses yang akan didukung melalui digitalisasi meliputi:

1. **Pencarian peluang pengembangan karier IT**  
   Mahasiswa mencari informasi bootcamp, beasiswa, dan pelatihan, membandingkan informasi yang tersedia, lalu memilih peluang yang sesuai dengan kebutuhannya.

2. **Perencanaan dan pemantauan pengembangan keterampilan**  
   Mahasiswa mengeksplorasi jalur karier IT, mempelajari keterampilan yang dibutuhkan, dan menyimpan progres belajar agar dapat melanjutkan proses pengembangannya.

3. **Persiapan CV dan portofolio untuk peluang karier**  
   Mahasiswa meninjau CV atau portofolionya untuk mengetahui bagian yang perlu diperbaiki sebelum melamar program atau kesempatan karier.

Ketiga alur tersebut merupakan rancangan awal yang perlu disepakati dan divalidasi bersama tim.

## Masalah yang Diidentifikasi

Mahasiswa yang ingin mengembangkan kemampuan dan karier di bidang IT dapat mengalami kesulitan menemukan dan membandingkan informasi peluang belajar serta menentukan keterampilan yang perlu dipelajari karena informasi tersedia di berbagai sumber.

Dampak yang mungkin timbul antara lain:
- Waktu yang dibutuhkan untuk mencari dan membandingkan informasi menjadi lebih banyak.
- Mahasiswa berisiko melewatkan kesempatan pendaftaran karena tidak mengetahui informasi atau tenggatnya.
- Mahasiswa mengalami kesulitan menentukan jalur pengembangan keterampilan yang sesuai dengan tujuan karier.

## Tujuan Proyek

EduPath IT bertujuan untuk:

- Mempermudah mahasiswa menemukan informasi peluang belajar dan pengembangan karier IT.
- Membantu mahasiswa memahami jalur karier serta keterampilan yang dibutuhkan.
- Memungkinkan mahasiswa menyimpan dan memantau progres belajar.
- Memberikan dukungan awal untuk evaluasi CV atau portofolio melalui AI, jika integrasinya memenuhi kebutuhan dan ruang lingkup proyek.

## Pengguna Sistem

### 1. Mahasiswa atau Pengunjung
Pengguna yang mencari informasi program, mengeksplorasi jalur karier IT, dan menggunakan fitur pengembangan keterampilan. Pengunjung tidak perlu login untuk menjelajahi informasi; login diperlukan untuk menyimpan progres belajar.

### 2. Admin
Pengguna yang bertanggung jawab mengelola informasi program agar data yang tersedia di direktori tetap relevan dan terpelihara.

## Fitur yang Direncanakan

| No. | Fitur | Deskripsi |
|---|---|---|
| 1 | Direktori Program | Menampilkan informasi bootcamp, beasiswa, dan pelatihan IT, termasuk pencarian, filter, detail, dan tautan pendaftaran. |
| 2 | Jalur Karier IT | Menampilkan jalur karier dan keterampilan yang perlu dipelajari. |
| 3 | Akun dan Progres Belajar | Pengguna masuk melalui Google atau email dan kata sandi, lalu bisa menyimpan progres per skill. |
| 4 | Review CV dengan AI | Pengguna memilih jalur dan 1–3 pengecekan untuk satu PDF maksimal 4 MB. Hasilnya dapat dibuka kembali di History. |
| 5 | Manajemen Program oleh Admin | Memungkinkan admin menambah, menampilkan, mengubah, dan menghapus data program. |

Fitur-fitur tersebut masih merupakan rancangan awal. Ruang lingkup versi pertama akan disesuaikan dengan hasil pembahasan tim dan feedback asisten.

## Ruang Lingkup Awal

Proyek difokuskan pada pengembangan platform web dengan fungsi utama untuk pencarian program, panduan jalur karier, penyimpanan progres belajar, pengelolaan data program, dan rencana integrasi AI.

Pengembangan belum mencakup sistem rekrutmen kerja, pembayaran program, pendaftaran langsung ke seluruh penyedia, maupun platform pembelajaran lengkap dengan video dan kuis.

## Penyimpanan data

Lihat [diagram relasi entitas EduPath IT](docs/erd/ERD.png) untuk menelusuri sembilan tabel dan dua belas relasi. [Sumber Mermaid](docs/erd/EduPath-IT.mmd) dapat diedit saat skema berubah.

Saat volume MySQL kosong, Compose mengimpor [skema lengkap](database/01_skema.sql) dan [data demonstrasi](docs/erd/02_data.sql) secara otomatis. Untuk database lama, periksa [migrasi](database/migrations) sebelum menerapkannya. Migrasi 002 membatasi riwayat CV menjadi lima hasil per akun, sedangkan skema baru tidak menerapkan batas tersebut.

### Rancangan data fitur

| Tabel | Fungsi |
|---|---|
| `users` | Akun pengguna dan admin. Satu akun dapat memiliki hash kata sandi, ID Google unik (`google_sub`), atau keduanya. |
| `programs` | Informasi resmi program, jenis dan nominal biaya, mata uang, durasi, pola belajar, syarat, status dan tenggat pendaftaran, serta waktu verifikasi. |
| `pathways` | Jalur karier IT beserta tautan referensinya. |
| `program_pathways` | Pasangan unik program dan jalur. Satu program bisa tampil pada beberapa roadmap dengan catatan relevansi masing-masing, misalnya skill yang dipelajari. |
| `pathway_skills` | Menyimpan daftar keterampilan dalam setiap jalur karier. |
| `user_pathways` | Menyimpan jalur karier yang diikuti pengguna. |
| `user_pathway_skill_progress` | Menyimpan status penyelesaian keterampilan pengguna. |
| `cv_reviews` | Satu baris per pengiriman yang selesai, berisi pemilik, jalur, waktu, skor tiap pengecekan, rata-rata, dan umpan balik dalam JSON. |
| `program_candidates` | Antrean usulan agen beserta tautan sumber, data yang diusulkan, status kurasi, dan keputusan admin. |

**Kartu program.** Gunakan `fee_type` untuk label gratis, berbayar, atau belum diketahui. Program berbayar dapat masuk meski penyedia belum mengumumkan nominalnya. `schedule_type` menjelaskan apakah peserta belajar mandiri atau mengikuti jadwal kelas. `deadline` dan `registration_status` menjelaskan pendaftaran. `is_active` mengatur visibilitas di direktori. Isi `verified_at` setelah memeriksa sumber resmi.

**History CV.** Backend menyimpan hasil setelah seluruh pengecekan yang dipilih selesai. Isi `score_1` sampai `score_3` sesuai urutan dan biarkan sisa kolom bernilai `NULL`. Database menghitung `check_count` dan `average_score`. Isi `feedback` dengan ringkasan, aspek penilaian, dan saran. PDF hanya diproses sementara. Ambil riwayat berdasarkan ID pengguna dari sesi login.

Setiap akun dapat menyimpan hasil review tanpa batas jumlah. Satu pengiriman menghasilkan satu entri History untuk 1–3 pengecekan. Hasil tersimpan sampai pengguna memilih untuk menghapusnya. Untuk penghapusan, gunakan `DELETE FROM cv_reviews WHERE id = ? AND user_id = ?` dengan ID pengguna dari sesi login.

**Kurasi agen.** Gunakan identitas yang stabil untuk tiap angkatan. Hitung `source_key` sebagai SHA-256 biner atas kombinasi penyedia, ID program dari penyedia (atau URL kanonis), dan angkatan. Saat agen menemukan entri yang sama, perbarui `last_seen_at`. Jika isi usulan berubah, kembalikan ke `pending` dan kosongkan keputusan sebelumnya. Saat admin menyetujui usulan, simpan program, jalur terkait, dan keputusan kurasi dalam satu transaksi.

## Skema relasional

### A. Pemetaan ERD ke Relasional

| Bagian ERD | Aturan | Hasil pada Skema |
| :--- | :--- | :--- |
| Entitas kuat `users`, `pathways`, `programs`, `pathway_skills`, `program_candidates`, `cv_reviews` | Aturan 1 (Entitas kuat) | Masing-masing menjadi satu tabel sendiri dengan PK `id` (`BIGINT UNSIGNED AUTO_INCREMENT`) dan atribut atomik. |
| `users` mencatat `programs` (0..1 : 0..N) | Aturan 4 (Relasi 1:N) | FK `created_by` (`NULL`, `ON DELETE SET NULL`) ditambahkan pada tabel `programs` merujuk `users(id)`. |
| `users` meninjau `program_candidates` (0..1 : 0..N) | Aturan 4 (Relasi 1:N) | FK `reviewed_by` (`NULL`, `ON DELETE SET NULL`) ditambahkan pada tabel `program_candidates` merujuk `users(id)`. |
| `programs` terkait `program_candidates` (0..1 : 0..N) | Aturan 4 (Relasi 1:N) | FK `program_id` (`NULL`, `ON DELETE SET NULL`) ditambahkan pada tabel `program_candidates` merujuk `programs(id)`. |
| `pathways` memuat `pathway_skills` (1..1 : 0..N) | Aturan 4 (Relasi 1:N) | FK `pathway_id` (`NOT NULL`, `ON DELETE CASCADE`) ditambahkan pada tabel `pathway_skills` merujuk `pathways(id)`. |
| `users` menyimpan `cv_reviews` (1..1 : 0..N) | Aturan 4 (Relasi 1:N) | FK `user_id` (`NOT NULL`, `ON DELETE CASCADE`) ditambahkan pada tabel `cv_reviews` merujuk `users(id)`. |
| `pathways` menjadi target `cv_reviews` (1..1 : 0..N) | Aturan 4 (Relasi 1:N) | FK `pathway_id` (`NOT NULL`, `ON DELETE RESTRICT`) ditambahkan pada tabel `cv_reviews` merujuk `pathways(id)`. |
| `programs` dikaitkan ke `pathways` (M:N) | Aturan 5 (Relasi M:N) | Dibentuk tabel jembatan `program_pathways` dengan PK gabungan sekaligus FK `(program_id, pathway_id)` dan atribut relasi `relevance_note`. |
| `users` mengikuti `pathways` (M:N) | Aturan 5 (Relasi M:N) | Dibentuk tabel jembatan `user_pathways` dengan surrogate PK `id`, `UNIQUE(user_id, pathway_id)`, FK `user_id` & `pathway_id`, serta atribut relasi `started_at` dan `status`. |
| `user_pathways` mencatat progres `pathway_skills` (M:N) | Aturan 5 (Relasi M:N) | Dibentuk tabel jembatan `user_pathway_skill_progress` dengan surrogate PK `id`, `UNIQUE(user_pathway_id, pathway_skill_id)`, FK `user_pathway_id` & `pathway_skill_id`, serta atribut relasi `is_completed` dan `completed_at`. |

### B. Notasi Skema Relasional

1. `users(PK: id, name, email, password_hash, role, created_at, updated_at, google_sub)`
   FK: tidak ada (UNIQUE: `email`, `google_sub`)

2. `programs(PK: id, title, provider_name, category, description, mode, location, deadline, source_url, registration_url, is_active, FK: created_by, created_at, updated_at, fee_type, fee_amount, fee_currency, duration_label, schedule_type, registration_status, requirements, verified_at)`
   FK: `created_by` -> `users(id)`

3. `pathways(PK: id, name, slug, description, is_active, created_at, updated_at, source_url)`
   FK: tidak ada (UNIQUE: `slug`)

4. `pathway_skills(PK: id, FK: pathway_id, name, description, sort_order, resource_url)`
   FK: `pathway_id` -> `pathways(id)`

5. `user_pathways(PK: id, FK: user_id, FK: pathway_id, started_at, status)`
   FK: `user_id` -> `users(id)`; `pathway_id` -> `pathways(id)` (UNIQUE: `user_id, pathway_id`)

6. `user_pathway_skill_progress(PK: id, FK: user_pathway_id, FK: pathway_skill_id, is_completed, completed_at)`
   FK: `user_pathway_id` -> `user_pathways(id)`; `pathway_skill_id` -> `pathway_skills(id)` (UNIQUE: `user_pathway_id, pathway_skill_id`)

7. `program_pathways(PK/FK: program_id, PK/FK: pathway_id, relevance_note)`
   FK: `program_id` -> `programs(id)`; `pathway_id` -> `pathways(id)`

8. `cv_reviews(PK: id, FK: user_id, FK: pathway_id, created_at, score_1, score_2, score_3, check_count, average_score, feedback)`
   FK: `user_id` -> `users(id)`; `pathway_id` -> `pathways(id)`

9. `program_candidates(PK: id, source_key, source_url, FK: program_id, proposed_data, status, discovered_at, last_seen_at, FK: reviewed_by, reviewed_at)`
   FK: `program_id` -> `programs(id)`; `reviewed_by` -> `users(id)` (UNIQUE: `source_key`)

## Anggota Kelompok

| NIM | Nama | Tanggung Jawab Awal |
|---|---|---|
| 25523277 | M. Rizky Ramadhan | UI/UX Design |
| 25523145 | Nabil Farrely | Backend & Database |
| 25523008 | Raja Augustav Noer | Frontend |
| 25523185 | Farrel Priya Arka Agrapana | Frontend |

Pembagian tugas dapat disesuaikan berdasarkan kebutuhan pengembangan dan kesepakatan kelompok.

## Pembaruan volume lama dan uji lokal

Volume baru otomatis menjalankan migrasi 003 dan 004. Untuk volume lama dengan skema lengkap, jalankan perintah PowerShell berikut sekali sebelum memulai web versi baru.

```powershell
Get-Content database/migrations/003_roadmaps.sql -Raw | docker compose exec -T db sh -c 'MYSQL_PWD="$MYSQL_PASSWORD" mysql -u"$MYSQL_USER" "$MYSQL_DATABASE"'
Get-Content database/migrations/004_web_roadmaps.sql -Raw | docker compose exec -T db sh -c 'MYSQL_PWD="$MYSQL_PASSWORD" mysql -u"$MYSQL_USER" "$MYSQL_DATABASE"'
docker compose up -d --build --no-deps web
node tests/health.mjs
node tests/spa.mjs
```

`node tests/flows.mjs` membuat akun uji pada database lokal dan menguji sesi, progres, serta riwayat. Jika TEST_ADMIN_PASSWORD tersedia, pengujian juga membuat lalu mengarsipkan program uji melalui akun admin demo. Jalankan hanya pada database pengujian.

EduPath IT merupakan proyek kelompok untuk PABW, MPTI dan praktikum Sistem dan Jaringan Komputer (SJK).
