
<?php

// Variabel dari Docker Compose didahulukan. PHP lokal dapat membaca .env langsung.
$envPath = dirname(__DIR__) . '/.env';
$env = is_file($envPath) ? parse_ini_file($envPath, false, INI_SCANNER_RAW) : [];
$readConfig = static function (string $key, string $default = '') use ($env): string {
    $value = getenv($key);
    return $value === false ? ($env[$key] ?? $default) : $value;
};

$host = $readConfig('DB_HOST', 'db');
$port = $readConfig('DB_PORT', '3306');
$dbname = $readConfig('DB_NAME', 'edupath_it');
$username = $readConfig('DB_USER', 'edupath_user');
$password = $readConfig('DB_PASSWORD');
unset($env, $readConfig);

if ($password === '') {
    throw new RuntimeException('DB_PASSWORD belum diatur.');
}

$dsn = "mysql:host={$host};port={$port};dbname={$dbname};charset=utf8mb4";

$options = [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES => false,
];

return new PDO($dsn, $username, $password, $options);