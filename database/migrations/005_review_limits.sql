CREATE TABLE IF NOT EXISTS gemini_usage (
    bucket VARCHAR(64) PRIMARY KEY,
    window_start BIGINT UNSIGNED NOT NULL,
    attempts INT UNSIGNED NOT NULL
) ENGINE=InnoDB;

UPDATE users SET password_hash = 'disabled'
WHERE password_hash = '$2y$12$HNMkbq0Wh4WhQeExo/wjxOqFqmqxvusBEqk6jgav7o70wRfAVI4yW';
