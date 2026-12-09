-- Jalankan SEKALI pada database edupath_it
-- yang masih menggunakan schema versi awal.
-- Jangan jalankan jika kolom-kolom ini sudah tersedia.

USE edupath_it;

ALTER TABLE programs
    ADD COLUMN price BIGINT UNSIGNED NULL AFTER mode,
    ADD COLUMN duration_value SMALLINT UNSIGNED NULL AFTER price,
    ADD COLUMN duration_unit ENUM('minggu', 'bulan') NULL AFTER duration_value,
    ADD COLUMN status ENUM('active', 'draft', 'inactive')
        NOT NULL DEFAULT 'draft' AFTER duration_unit;

-- Pertahankan status program lama berdasarkan is_active.
UPDATE programs
SET status = CASE
    WHEN is_active = 1 THEN 'active'
    ELSE 'inactive'
END;
