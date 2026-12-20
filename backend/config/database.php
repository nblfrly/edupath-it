<?php

declare(strict_types=1);

$envPath = dirname(__DIR__, 2) . '/.env';
$env = is_file($envPath) ? parse_ini_file($envPath, false, INI_SCANNER_RAW) : [];
$readEnv = static function (string $key, string $default = '') use ($env): string {
    $value = getenv($key);
    return $value === false ? ($env[$key] ?? $default) : $value;
};

$password = $readEnv('DB_PASSWORD');
if ($password === '') {
    throw new RuntimeException('DB_PASSWORD belum diatur.');
}

$dsn = sprintf(
    'mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4',
    $readEnv('DB_HOST', 'db'),
    $readEnv('DB_PORT', '3306'),
    $readEnv('DB_NAME', 'edupath_it')
);

return new PDO($dsn, $readEnv('DB_USER', 'edupath_user'), $password, [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES => false,
    PDO::ATTR_TIMEOUT => 3,
]);
