CREATE TABLE IF NOT EXISTS pathway_activity (
    enrollment_id BIGINT UNSIGNED PRIMARY KEY,
    skill_id BIGINT UNSIGNED NOT NULL,
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    FOREIGN KEY (enrollment_id) REFERENCES user_pathways(id) ON DELETE CASCADE,
    FOREIGN KEY (skill_id) REFERENCES pathway_skills(id) ON DELETE CASCADE
);

START TRANSACTION;
SET @cyber = (SELECT id FROM pathways WHERE slug='cybersecurity-analyst');

UPDATE pathway_skills SET sort_order = CASE name
    WHEN 'Dasar Jaringan' THEN 7 WHEN 'Linux' THEN 5 WHEN 'Keamanan Sistem' THEN 13 END
WHERE pathway_id=@cyber AND name IN ('Dasar Jaringan','Linux','Keamanan Sistem')
    AND resource_url LIKE 'https://example.com/%';

INSERT INTO pathway_skills (pathway_id, name, description, sort_order)
SELECT @cyber, t.topic, t.summary, t.position
FROM (
    SELECT 1 position, 'Perangkat keras' topic, 'Kenali fungsi CPU, memori, dan media penyimpanan.' summary
    UNION ALL SELECT 2,'Sistem operasi','Bandingkan fungsi kernel, aplikasi, dan layanan sistem.'
    UNION ALL SELECT 3,'Manajemen file','Susun direktori dan pelajari cara membuat cadangan.'
    UNION ALL SELECT 4,'Izin akses','Bedakan hak baca, tulis, dan eksekusi.'
    UNION ALL SELECT 6,'Proses sistem','Kenali perbedaan proses pengguna dan layanan latar belakang.'
    UNION ALL SELECT 8,'Alamat IP','Bedakan alamat privat, publik, dan alamat loopback.'
    UNION ALL SELECT 9,'DNS','Ikuti proses penerjemahan nama domain menjadi alamat IP.'
    UNION ALL SELECT 10,'Subnetting','Pelajari cara membagi jaringan IP menjadi subnet dan menghitung jumlah alamat yang tersedia.'
    UNION ALL SELECT 11,'Routing','Pelajari peran gateway dan tabel rute.'
    UNION ALL SELECT 12,'Firewall','Kenali cara aturan firewall membatasi lalu lintas.'
    UNION ALL SELECT 14,'Enkripsi','Bedakan perlindungan data saat tersimpan dan saat dikirim.'
    UNION ALL SELECT 15,'Autentikasi','Pelajari faktor autentikasi dan pemulihan akun.'
    UNION ALL SELECT 16,'Pengelolaan log','Identifikasi waktu, sumber, dan jenis peristiwa pada log.'
    UNION ALL SELECT 17,'Audit konfigurasi','Susun daftar pemeriksaan konfigurasi yang aman.'
    UNION ALL SELECT 18,'Pemulihan data','Rencanakan pengujian pemulihan dari cadangan.'
    UNION ALL SELECT 19,'Deteksi insiden','Kenali indikator gangguan layanan dan aktivitas tidak biasa.'
    UNION ALL SELECT 20,'Analisis log','Kelompokkan peristiwa berdasarkan waktu dan sumber.'
    UNION ALL SELECT 21,'Forensik dasar','Pelajari dokumentasi dan integritas bukti digital.'
    UNION ALL SELECT 22,'Triase insiden','Urutkan prioritas berdasarkan dampak dan urgensi.'
    UNION ALL SELECT 23,'Pelaporan','Tulis ringkasan insiden, dampak, dan tindakan perbaikan.'
    UNION ALL SELECT 24,'Evaluasi risiko','Nilai kemungkinan dan dampak risiko serta pilihan mitigasi.'
) t
WHERE @cyber IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM pathway_skills WHERE pathway_id=@cyber AND name=t.topic
);

UPDATE user_pathways u SET status='in_progress'
WHERE u.pathway_id=@cyber AND u.status='completed' AND EXISTS (
    SELECT 1 FROM pathway_skills s WHERE s.pathway_id=@cyber AND NOT EXISTS (
        SELECT 1 FROM user_pathway_skill_progress p WHERE p.user_pathway_id=u.id
          AND p.pathway_skill_id=s.id AND p.is_completed
    )
);
COMMIT;
