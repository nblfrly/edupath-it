<?php

declare(strict_types=1);

ini_set('display_errors', '0');
ini_set('log_errors', '1');
require_once __DIR__ . '/helpers/response.php';
require_once __DIR__ . '/helpers/session.php';
require_once __DIR__ . '/helpers/validation.php';

function query(string $sql, array $values = []): PDOStatement
{
    $statement = database()->prepare($sql);
    $statement->execute($values);
    return $statement;
}

set_exception_handler(static function (Throwable $error): void {
    error_log(sprintf(
        '%s (%s) at %s:%d',
        get_class($error),
        $error->getCode(),
        basename($error->getFile()),
        $error->getLine()
    ));
    fail(500, 'INTERNAL_ERROR', 'Terjadi kesalahan pada server.');
});

function database(): PDO
{
    static $connection;

    if ($connection !== null) {
        return $connection;
    }

    try {
        $connection = require __DIR__ . '/config/database.php';
    } catch (PDOException $error) {
        error_log('MySQL connection failed: ' . $error->getCode());
        fail(503, 'DATABASE_UNAVAILABLE', 'Koneksi database tidak tersedia.');
    }

    return $connection;
}
