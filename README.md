# EduPath IT

EduPath IT membantu mahasiswa memilih jalur karier IT, menemukan program belajar, dan menilai CV sesuai jalur yang dituju. Proyek kelompok ini dikembangkan untuk PABW, MPTI, dan Sistem dan Jaringan Komputer (SJK).

**[Langsung ke presentasi SJK](#presentasi-sjk)** · [Instalasi](#menjalankan) · [Arsitektur](#arsitektur) · [Pengujian](#pengembangan-dan-pengujian) · [Tim](#anggota-kelompok)

## Permasalahan

Informasi bootcamp, beasiswa, dan pelatihan tersebar di banyak situs. Setelah memilih bidang, mahasiswa masih perlu menentukan urutan belajar dan menilai apakah proyek yang tercantum di CV sudah menunjukkan keterampilan yang relevan.

## Solusi

Mahasiswa bisa membuka jalur Cybersecurity Analyst, memilih topik pertama, lalu mencari program terkait. Setelah masuk, mahasiswa dapat menandai topik yang selesai, melanjutkan belajar dari beranda, dan meninjau CV untuk jalur yang sama.

## Fitur

| Pengguna | Fitur | Cara mencoba |
|---|---|---|
| Pengunjung | Roadmap dan direktori program | Telusuri jalur, materi, biaya, dan tenggat program tanpa masuk. |
| Mahasiswa | Akun dan progres | Daftar dengan email, pilih **Mulai roadmap**, selesaikan satu topik, lalu buka beranda. |
| Mahasiswa | Review CV dan riwayat | Pilih jalur dan unggah PDF maksimal 4 MB. Setiap akun dapat menyimpan lima hasil. |
| Admin | Manajemen program | Tambah, edit, atau arsipkan program. Program yang diarsipkan hilang dari katalog. |

Katalog awal berisi 13 entri dari situs penyelenggara yang diperiksa pada 27 Desember 2026. Dua jalur AI Camp memakai formulir yang sama. Jadwal, biaya, dan kuota dapat berubah. Periksa kembali sumber resmi sebelum demo. Admin dapat memperbarui katalog melalui Kelola program.

### Memperbarui katalog di laptop anggota

Volume baru menjalankan [migrasi 006](database/migrations/006_official_catalog.sql) otomatis. Untuk volume lama yang sudah menjalankan migrasi 005, buat backup dan jalankan perintah berikut dari folder proyek saat MySQL aktif.

```powershell
Get-Content database/migrations/006_official_catalog.sql | docker compose exec -T db sh -c 'MYSQL_PWD=$MYSQL_PASSWORD mysql -u$MYSQL_USER $MYSQL_DATABASE'
```

Di macOS atau Linux, ganti `Get-Content` dengan `cat`. Migrasi mengarsipkan program contoh asli, mempertahankan riwayat kurasi, lalu memasukkan program berdasarkan pasangan judul dan URL sumber. Jalankan sekali sebelum mengedit judul atau URL melalui admin. Katalog tidak melakukan sinkronisasi otomatis dengan penyedia.

### Materi roadmap

Sepuluh jalur mengacu pada [roadmap.sh](https://roadmap.sh/roadmaps). Frontend dan Backend masing-masing memiliki 25 topik, Cybersecurity 24, dan tujuh jalur lainnya masing-masing 12. Tiap topik memuat latihan serta tautan belajar. Tiap jalur memiliki proyek akhir.

Volume baru menjalankan migrasi 007 dan 010 otomatis. Migrasi 010 mempertahankan ID topik dan progres yang ada. Jalur yang sebelumnya selesai akan kembali aktif jika ada topik baru yang belum diselesaikan. Untuk volume lama, pastikan migrasi 003 dan 004 sudah diterapkan. Buat backup sebelum menjalankan perintah berikut dari PowerShell. Di macOS, gunakan `cat` sebagai pengganti `Get-Content`.

```powershell
Get-Content database/migrations/007_topic_resources.sql | docker compose exec -T db sh -c 'MYSQL_PWD=$MYSQL_PASSWORD mysql -u$MYSQL_USER $MYSQL_DATABASE'
Get-Content -Raw -Encoding utf8 database/migrations/010_catalog_content.sql | docker compose exec -T db sh -c 'MYSQL_PWD="$MYSQL_PASSWORD" mysql --default-character-set=utf8mb4 -u "$MYSQL_USER" "$MYSQL_DATABASE"'
docker compose up -d --build --no-deps web
node tests/roadmaps.mjs
```

Pengujian memeriksa data katalog melalui API. Ketersediaan situs tujuan perlu dicek terpisah.

### Mengganti ikon

Ganti berkas di `frontend/public/images/icons/` dengan nama yang sama, misalnya `search.svg`. Gunakan SVG berlatar transparan dengan viewBox persegi. AppIcon menggunakan bentuk SVG sebagai mask sehingga warnanya mengikuti tema. Lisensi ikon Lucide ada di `LICENSE.txt`. Ilustrasi tepi beranda ada di `frontend/public/images/trail.svg`.

Docker memasang folder images secara read-only ke /var/www/html/images. Setelah mengganti file di laptop, muat ulang halaman tanpa cache. Tidak perlu build ulang untuk mengganti berkas yang namanya sama.

### Keamanan akun

Volume baru menjalankan migrasi 009 otomatis. Untuk volume lama, setelah migrasi 008, jalankan perintah ini sebelum membangun ulang web. Migrasi ini membuat tabel pembatasan login dan aman dijalankan ulang.

```powershell
Get-Content database/migrations/009_auth_limits.sql | docker compose exec -T db sh -c 'MYSQL_PWD="$MYSQL_PASSWORD" mysql -u "$MYSQL_USER" "$MYSQL_DATABASE"'
```

Sandi baru minimal 15 karakter dan maksimal 72 byte. Masuk dengan sandi lama lalu pilih **Ganti kata sandi** untuk memperbaruinya. Semua sesi akun perlu masuk kembali setelah perubahan.

Login dan konfirmasi sandi berbagi batas lima kegagalan per akun selama sepuluh menit sejak percobaan pertama. Verifikasi yang berhasil menghapus hitungan. Sesi berakhir setelah 30 menit tanpa permintaan yang menggunakan sesi, atau 12 jam sejak login.

### Membuat akun admin

Volume baru otomatis menjalankan migrasi 008. Untuk volume lama yang belum memiliki kolom `role_version`, buat cadangan lalu jalankan sekali dari PowerShell sebelum memperbarui web.

```powershell
Get-Content database/migrations/008_super_admin.sql | docker compose exec -T db sh -c 'MYSQL_PWD="$MYSQL_PASSWORD" mysql -u "$MYSQL_USER" "$MYSQL_DATABASE"'
docker compose up -d --build --no-deps web
```

Untuk membuat Super Admin pertama pada instalasi baru, jalankan perintah berikut di terminal privat.

```bash
docker compose exec web php /var/www/backend/cli/create-admin.php pemilik@example.test --super
```

Simpan kata sandi yang ditampilkan sekali. Untuk menambah admin berikutnya, minta calon admin mendaftar. Buka **Dashboard admin → Kelola pengguna**, cari email, pilih **Jadikan Admin**, lalu konfirmasi dengan kata sandi Super Admin. Pilih **Cabut akses** untuk mengembalikan peran pengguna. Setiap perubahan peran mengharuskan akun terkait masuk ulang.

#### Membuat admin biasa lewat terminal

Setelah web dan database siap, ganti alamat contoh dengan email baru. Jalankan di terminal privat tanpa berbagi layar.

```bash
docker compose exec web php /var/www/backend/cli/create-admin.php pengelola@example.test
```

Simpan sandi acak yang muncul sekali di pengelola sandi. Masuk melalui menu Masuk. Perintah ini menolak alamat yang sudah terdaftar dan tidak mengubah akun lama.

### Sebelum menjalankan tunnel

Volume baru menjalankan migrasi 005 saat inisialisasi. Untuk volume lama, buat backup lalu jalankan perintah berikut di PowerShell sebelum mengaktifkan tunnel.

```powershell
Get-Content database/migrations/005_review_limits.sql | docker compose exec -T db sh -c 'MYSQL_PWD=$MYSQL_PASSWORD mysql -u$MYSQL_USER $MYSQL_DATABASE'
```

Simpan TUNNEL_TOKEN hanya di .env lokal. Jangan bagikan keluaran lengkap docker inspect atau docker compose config karena dapat memuat rahasia. Gunakan docker compose config -q untuk validasi.

Setiap akun mendapat tiga review yang berhasil disimpan per interval tetap 10 menit. Menghapus riwayat tidak mengembalikan kuota. Gemini dan Groq berbagi batas 50 permintaan per hari untuk seluruh pengguna, termasuk permintaan yang gagal di penyedia. Kuota bersama kembali pukul 07.00 WIB.

### Review CV

Gemini dan Groq memeriksa apakah dokumen berupa CV, lalu menilai struktur (25%), kesesuaian jalur (25%), keterampilan dan proyek (30%), serta bahasa (20%). Hasilnya memuat alasan skor dan prioritas perbaikan.

Setelah pengguna setuju, aplikasi mengirim teks CV dan informasi jalur ke penyedia pilihan. Jika teks kurang dari 40 karakter, aplikasi meminta izin tambahan. Gemini menerima PDF utuh, sedangkan Groq menerima gambar JPEG tiap halaman (maksimal tiga halaman). EduPath hanya menyimpan hasil review.

Isi `GEMINI_API_KEY` atau `GROQ_API_KEY` di `.env` sesuai penyedia yang digunakan, lalu jalankan `docker compose up -d --no-deps web`. Model diatur melalui `GEMINI_MODEL`, `GROQ_MODEL` untuk teks dan `GROQ_VISION_MODEL` untuk gambar.

## Stack

| Lapisan | Teknologi |
|---|---|
| Antarmuka | Vue 3, Vue Router, Vite, CSS native, PDF.js |
| Backend | PHP 8.4, Apache, REST API, PDO, PHP Session |
| Penyimpanan | MySQL 8, named volume Docker |
| Infrastruktur | Docker Compose, jaringan bridge, phpMyAdmin |
| Build | Node.js 24 dan npm untuk Vue, Composer tersedia di image PHP |

## Menjalankan

### Instalasi pertama

Gunakan Docker Desktop dengan Linux containers dan Docker Compose. Node.js di laptop hanya diperlukan untuk pengembangan frontend atau menjalankan tes JavaScript. Semua contoh perintah menggunakan PowerShell dari folder yang berisi `compose.yaml`.

Jika proyek sudah ada di laptop, gunakan folder tersebut. Untuk salinan baru dari GitHub, jalankan perintah berikut setelah memastikan versi yang diperlukan sudah di-push.

```powershell
git clone https://github.com/nblfrly/edupath-it.git
Set-Location edupath-it
```

Buat `.env` jika belum tersedia.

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

Gunakan `docker compose stop` untuk menghentikan layanan dan `docker compose start` untuk menyalakannya kembali. Setelah perubahan kode web, jalankan `docker compose up -d --build --wait web`.

## Arsitektur

```text
Browser → localhost:8080 → web (Apache)
                           ├── Vue 3 + Vue Router
                           └── /api → PHP 8.4 → PDO ──┐
Browser → localhost:8081 → phpmyadmin ───────────────┤
                                                     ↓
                                           db (MySQL 8)
                                                     ↓
                                           edupath_mysql_data
```

[Dockerfile](Dockerfile) membangun SPA dengan Node.js 24 dan Vite. Apache menyajikan hasil build dan meneruskan rute REST ke PHP Native. [Compose](compose.yaml) mengatur tiga layanan. MySQL hanya tersedia di jaringan internal melalui `db:3306`.

| Lokasi | Tanggung jawab |
|---|---|
| [frontend/src](frontend/src) | Halaman Vue, komponen, layout, router dan layanan data |
| [frontend/public](frontend/public) | Tema, logo, dan favicon tersedia melalui dua bind mount read-only di container web. |
| [frontend/src/styles](frontend/src/styles) | type.css untuk tipografi dan base.css untuk aturan bersama. Gaya lokal memakai scoped CSS di file Vue. |
| [backend](backend) | Satu aplikasi PHP modular. [Router](backend/routes.php) memetakan metode dan URL. Helper menangani respons JSON, sesi dan validasi. |
| [backend/config/database.php](backend/config/database.php) | Koneksi PDO sesuai environment |
| [docker/apache.conf](docker/apache.conf) | Memisahkan rute Vue, API dan aset statis |
| [database](database) dan [docs/erd](docs/erd) | Skema, migrasi, diagram dan data demonstrasi |

Kode antarmuka ada di [frontend/src](frontend/src). Vite memuat [main.js](frontend/src/main.js) melalui [frontend/index.html](frontend/index.html).

### Demo bind mount frontend

Setelah update pertama, jalankan `docker compose up -d --build --no-deps web` dengan database aktif. Buka localhost:8080 dalam tema terang.

1. Ubah `--primary` di [theme.css](frontend/public/css/theme.css) atau teks EduPath di [logo.svg](frontend/public/images/logo.svg). Pertahankan atribut `id="wordmark"` agar Vue bisa memuat logo.
2. Simpan dan muat ulang browser. Jika aset masih tersimpan di cache, gunakan Ctrl+Shift+R atau Cmd+Shift+R. Bandingkan `docker compose ps -q web` sebelum dan sesudah perubahan.
3. Jalankan `docker compose up -d --no-build --no-deps --force-recreate web`. ID container berubah dan aset tetap mengikuti file di laptop. Kembalikan file setelah demo.

Apache membaca folder css dan images dari host di `/var/www/html/css` dan `/var/www/html/images`. Hanya tempatkan aset publik di sana. Perubahan pada komponen Vue, JavaScript, dan CSS di src tetap memerlukan build ulang.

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

Saat database sengaja dihentikan, jalankan `node tests/health.mjs http://127.0.0.1:8080 --db-offline`. Untuk menguji penilaian CV dengan respons simulasi, jalankan `Get-Content tests/review.php | docker compose exec -T web php`.

## Presentasi SJK

**Tujuan demo** — buktikan bahwa website PABW dilayani oleh container web, PHP membaca data MySQL melalui jaringan Docker, dan data bertahan ketika container diganti. Ketiga container berjalan di satu host Docker. Konfigurasi ini menunjukkan pemisahan layanan pada tingkat container.

### Persiapan sebelum presentasi

1. Jalankan Docker Desktop. Saat internet tersedia, jalankan `docker compose up -d --build --wait` setelah perubahan kode terakhir.
2. Siapkan akun dan data fiktif. Buat [backup database](#backup-database) sebelum menguji penggantian container.
3. Hentikan Vite dengan Ctrl+C di terminalnya. Buka [web Docker](http://127.0.0.1:8080/) dan [phpMyAdmin](http://127.0.0.1:8081/) di tab berbeda. Hindari port 5173.
4. Siapkan dua terminal PowerShell di folder proyek. Gunakan satu untuk Compose dan satu untuk MySQL. Tutup file `.env` dan hindari menampilkan konfigurasi berisi kredensial di proyektor.

### 1. Nyalakan dan tunjukkan tiga layanan

```powershell
docker compose config -q
docker compose up -d --no-build --pull never --wait
docker ps
docker network inspect edupath_default --format '{{range .Containers}}{{println .Name .IPv4Address}}{{end}}'
docker volume inspect edupath_mysql_data --format '{{.Name}} {{.Driver}}'
```

> “Browser membuka port 8080. Apache menyajikan Vue dan menjalankan API PHP. PHP mengakses MySQL lewat nama layanan db di port 3306. phpMyAdmin di port 8081 adalah alat administrasi yang juga terhubung langsung ke db.”

| Layanan | Akses | Bukti yang ditunjukkan |
|---|---|---|
| `web` | `127.0.0.1:8080 → 80` | Beranda dan API merespons. |
| `db` | `db:3306` di jaringan Docker | Status healthy. Port MySQL tidak dipublikasikan ke host. |
| `phpmyadmin` | `127.0.0.1:8081 → 80` | Bisa membuka tabel MySQL dengan akun database. |

### 2. Simpan progres dari website

Daftar dengan nama unik seperti **Demo SJK 01**. Pilih satu roadmap, tandai satu topik selesai, lalu muat ulang beranda. Catat nama jalur dan topiknya. Gunakan nama yang sama di kueri berikut.

### 3. Matikan web dan buktikan MySQL tetap hidup

```powershell
docker compose stop web
docker compose ps -a
curl.exe --max-time 5 http://127.0.0.1:8080/api/health
```

Permintaan baru seharusnya gagal terhubung. Halaman yang sudah terbuka bisa tetap terlihat di browser. Di terminal kedua, gunakan akun DB_USER dan masukkan DB_PASSWORD saat diminta.

```powershell
docker compose exec db mysql -u edupath_user -p edupath_it
```

Di prompt MySQL, jalankan kueri ini untuk menunjukkan data yang tadi disimpan lewat website.

```sql
SELECT u.id, u.name, p.name AS jalur, s.name AS topik, g.is_completed
FROM users u
JOIN user_pathways up ON up.user_id = u.id
JOIN pathways p ON p.id = up.pathway_id
JOIN user_pathway_skill_progress g ON g.user_pathway_id = up.id
JOIN pathway_skills s ON s.id = g.pathway_skill_id
WHERE u.name = 'Demo SJK 01' AND g.is_completed = 1;
exit
```

Catat ID pengguna dan hasil kueri. Kembali ke PowerShell dan pulihkan web.

```powershell
docker compose start web
curl.exe -i http://127.0.0.1:8080/api/health/db
```

### 4. Matikan MySQL dan bandingkan dua endpoint

```powershell
docker compose stop db
docker compose ps -a
curl.exe -i http://127.0.0.1:8080/api/health
curl.exe -i http://127.0.0.1:8080/api/health/db
```

| Permintaan | Hasil yang diharapkan | Penjelasan |
|---|---|---|
| `/api/health` | HTTP 200 | Apache dan PHP tetap berjalan. |
| `/api/health/db` | HTTP 503 | PHP gagal membuka koneksi MySQL. |

Muat ulang katalog. Aset Vue masih bisa dimuat, tetapi data baru dari MySQL tidak tersedia. Pulihkan database dan tunggu sampai endpoint kedua kembali menghasilkan HTTP 200.

```powershell
docker compose up -d --no-build --pull never --wait db
curl.exe -i http://127.0.0.1:8080/api/health/db
```

### 5. Matikan phpMyAdmin

```powershell
docker compose stop phpmyadmin
curl.exe --max-time 5 http://127.0.0.1:8081/
curl.exe -i http://127.0.0.1:8080/api/health/db
docker compose start phpmyadmin
```

Port 8081 tidak bisa diakses saat phpMyAdmin mati. API database tetap menghasilkan HTTP 200 karena PHP memakai PDO untuk mengakses MySQL secara langsung.

### 6. Ganti container dan periksa persistensi

> **Jangan jalankan `docker compose down -v` atau hapus volume `edupath_mysql_data`.** Volume adalah tempat penyimpanan aktif. Backup SQL disimpan terpisah.

Catat ID awal. Jalankan **satu baris penggantian setiap kali**, lalu periksa layanan terkait sebelum melanjutkan. Opsi `--force-recreate` mengganti container dan `--no-deps` membatasi operasi ke layanan yang dipilih.

```powershell
docker compose ps -q
docker compose up -d --no-deps --force-recreate --no-build --pull never --wait web
docker compose up -d --no-deps --force-recreate --no-build --pull never --wait db
docker compose up -d --no-deps --force-recreate --no-build --pull never --wait phpmyadmin
docker compose ps -q
docker inspect edupath-db-1 --format '{{range .Mounts}}{{if .Name}}{{.Name}} -> {{.Destination}}{{end}}{{end}}'
```

| Setelah diganti | Bukti |
|---|---|
| Web | Tampilan kembali dari image yang berisi hasil build Vue dan kode PHP. Masuk lagi jika sesi PHP hilang. |
| MySQL | ID container berubah, tetapi mount tetap `edupath_mysql_data → /var/lib/mysql`. Ulangi kueri langkah 3 dan cocokkan ID pengguna serta topik dengan beranda. |
| phpMyAdmin | Buka kembali port 8081 dan masuk ulang jika diminta. |

Jika diminta menghapus seluruh container sekaligus, gunakan perintah berikut. Compose membuat ulang jaringan dan memakai kembali volume yang sama.

```powershell
docker compose down
docker compose up -d --no-build --pull never --wait
docker compose ps
```

### 7. Demo tanpa internet dan penutupan

Setelah image tersedia, putuskan Wi-Fi dan koneksi internet lain untuk gladi. Ulangi langkah 1, buka ulang beranda, simpan progres, lalu buka riwayat CV. Review baru dan tautan materi eksternal memerlukan internet. Opsi `--pull never` hanya mencegah pengunduhan image.

> “Saat web dihentikan, MySQL masih bisa menjawab kueri. Saat MySQL dihentikan, PHP masih merespons. Setelah container diganti, aplikasi kembali dari image dan progres tetap ada di volume.”

Setelah presentasi, jalankan `docker compose stop`. Ketiga layanan memakai `restart: unless-stopped`. Layanan yang dihentikan manual bisa dinyalakan lagi dengan `docker compose start`.

### Backup database

Jalankan sebelum gladi dengan database aktif. Perintah ini membuat dump di container lalu menyalinnya ke folder lokal yang diabaikan Git.

```powershell
New-Item -ItemType Directory -Force output/backups | Out-Null
$file = "edupath-$(Get-Date -Format yyyyMMdd-HHmmss).sql"
docker compose exec -T db sh -c 'umask 077; MYSQL_PWD=$MYSQL_ROOT_PASSWORD mysqldump -uroot --single-transaction --no-tablespaces --set-gtid-purged=OFF --routines --events --triggers --result-file=/tmp/$1 $MYSQL_DATABASE' sh $file
if ($LASTEXITCODE -ne 0) { throw 'Backup MySQL gagal' }
docker compose cp "db:/tmp/$file" "output/backups/$file"
if ($LASTEXITCODE -ne 0) { throw 'Gagal menyalin backup' }
Get-Content "output/backups/$file" -Tail 1
docker compose exec -T db unlink "/tmp/$file"
```

Pastikan baris terakhir memuat `Dump completed`. Simpan file secara privat karena berisi data akun dan hasil review. Untuk menguji pemulihan, gunakan database terpisah.

### Jika demo terkendala

| Gejala | Tindakan |
|---|---|
| Website masih terlihat setelah web mati | Pastikan port 8080, lalu uji permintaan baru dengan `curl.exe`. Periksa `docker compose ps -a` dan layanan lain di port tersebut. |
| Data tidak muncul | Cek `/api/health/db`, status MySQL, dan mount volume di langkah 6. Pastikan proyek Compose bernama `edupath`. |
| MySQL belum healthy | Jalankan `docker compose logs --tail 30 db` di luar proyektor. Jangan menghapus volume untuk memperbaiki sandi. |
| Image belum tersedia | Sambungkan internet dan jalankan `docker compose up -d --build --wait` sebelum mengulang demo offline. |
| Perubahan kode belum muncul | Bangun ulang web dengan `docker compose up -d --build --no-deps web`. |

## Anggota Kelompok

| NIM | Nama | Tanggung Jawab Awal |
|---|---|---|
| 25523277 | M. Rizky Ramadhan | UI/UX Design |
| 25523145 | Nabil Farrely | Backend & Database |
| 25523008 | Raja Augustav Noer | Frontend |
| 25523185 | Farrel Priya Arka Agrapana | Frontend |

Pembagian tugas dapat disesuaikan berdasarkan kebutuhan pengembangan dan kesepakatan kelompok.

## Catatan proyek dan database

<details>
<summary>Latar belakang, proses bisnis, dan ruang lingkup</summary>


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
- Membantu mahasiswa mengevaluasi CV sesuai jalur pilihan.

## Pengguna Sistem

### 1. Mahasiswa atau Pengunjung
Pengguna yang mencari informasi program, mengeksplorasi jalur karier IT, dan menggunakan fitur pengembangan keterampilan. Pengunjung tidak perlu login untuk menjelajahi informasi; login diperlukan untuk menyimpan progres belajar.

### 2. Admin
Pengguna yang bertanggung jawab mengelola informasi program agar data yang tersedia di direktori tetap relevan dan terpelihara.

## Ruang Lingkup Awal

Proyek difokuskan pada pengembangan platform web dengan fungsi utama untuk pencarian program, panduan jalur karier, penyimpanan progres belajar, pengelolaan data program, dan review CV.

Pengembangan belum mencakup sistem rekrutmen kerja, pembayaran program, pendaftaran langsung ke seluruh penyedia, maupun platform pembelajaran lengkap dengan video dan kuis.

</details>

## Penyimpanan data

Lihat [diagram relasi entitas EduPath IT](docs/erd/ERD.png) untuk menelusuri sembilan tabel dan dua belas relasi. [Sumber Mermaid](docs/erd/EduPath-IT.mmd) dapat diedit saat skema berubah.

Saat volume MySQL kosong, Compose mengimpor [skema lengkap](database/01_skema.sql) dan [data demonstrasi](docs/erd/02_data.sql) secara otomatis. Untuk database lama, periksa [migrasi](database/migrations) sebelum menerapkannya. Backend membatasi riwayat CV menjadi lima hasil per akun.

Migrasi 003 menambahkan tabel `pathway_activity` untuk menyimpan topik terakhir. Tabel ini melengkapi sembilan tabel dalam ERD awal.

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

**Riwayat CV.** Untuk kedua penyedia, `score_1` menyimpan nilai akhir berbobot dan `feedback` menyimpan rincian empat kriteria. MySQL menghitung `average_score` dari kolom skor yang terisi. Saat riwayat penuh, hapus satu hasil sebelum memulai review baru.

**Rancangan kurasi agen.** Gunakan identitas yang stabil untuk tiap angkatan. Hitung `source_key` sebagai SHA-256 biner atas kombinasi penyedia, ID program dari penyedia (atau URL kanonis), dan angkatan. Saat agen menemukan entri yang sama, perbarui `last_seen_at`. Jika isi usulan berubah, kembalikan ke `pending` dan kosongkan keputusan sebelumnya. Saat admin menyetujui usulan, simpan program, jalur terkait, dan keputusan kurasi dalam satu transaksi.

<details>
<summary>Pemetaan ERD dan notasi relasional awal</summary>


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

</details>

## Pembaruan volume lama dan uji lokal

Volume baru otomatis menjalankan migrasi 003 dan 004. Untuk volume lama, buat backup dan periksa migrasi yang belum diterapkan. Jalankan hanya baris SQL yang diperlukan, berurutan. Lewati langkah ini saat demo jika roadmap sudah lengkap.

```powershell
Get-Content database/migrations/003_roadmaps.sql -Raw | docker compose exec -T db sh -c 'MYSQL_PWD="$MYSQL_PASSWORD" mysql -u"$MYSQL_USER" "$MYSQL_DATABASE"'
Get-Content database/migrations/004_web_roadmaps.sql -Raw | docker compose exec -T db sh -c 'MYSQL_PWD="$MYSQL_PASSWORD" mysql -u"$MYSQL_USER" "$MYSQL_DATABASE"'
docker compose up -d --build --no-deps web
node tests/health.mjs
node tests/spa.mjs
```

### Tes integrasi terpisah

Gunakan Docker Compose 2.24.4 atau lebih baru dan Node.js 24. Proyek edupath-test memakai port 18080 dan volume edupath-test_mysql_data. Tes membuat dua akun mahasiswa, satu admin, dan satu program uji. Gemini dan Groq dinonaktifkan di web uji.

```bash
docker compose -p edupath-test -f compose.yaml -f tests/compose.test.yaml up -d --build --wait web
node tests/flows.mjs
docker compose -p edupath-test -f compose.yaml -f tests/compose.test.yaml down
```

Perintah terakhir mempertahankan volume uji. Gunakan nama proyek dan kedua file Compose pada setiap perintah Docker pengujian.
