ALTER TABLE users
    MODIFY role ENUM('user', 'admin', 'super_admin') NOT NULL DEFAULT 'user',
    ADD COLUMN role_version INT UNSIGNED NOT NULL DEFAULT 0;
