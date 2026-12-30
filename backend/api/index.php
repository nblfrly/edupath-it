<?php

declare(strict_types=1);

require dirname(__DIR__) . '/bootstrap.php';

$routes = require dirname(__DIR__) . '/routes.php';
$path = rtrim(explode('?', $_SERVER['REQUEST_URI'], 2)[0], '/');
$method = $_SERVER['REQUEST_METHOD'];

$handlers = $routes[$path] ?? null;

if ($handlers === null) {
    fail(404, 'NOT_FOUND', 'Endpoint tidak ditemukan.');
}

if ($method === 'HEAD' && isset($handlers['GET'])) {
    $method = 'GET';
}
if (!isset($handlers[$method])) {
    $allowed = array_keys($handlers);
    if (isset($handlers['GET'])) {
        $allowed[] = 'HEAD';
    }

    header('Allow: ' . implode(', ', $allowed));
    fail(405, 'METHOD_NOT_ALLOWED', 'Metode HTTP tidak didukung.');
}

if (!in_array($method, ['GET', 'HEAD'], true)) {
    $site = $_SERVER['HTTP_SEC_FETCH_SITE'] ?? 'same-origin';
    if ($site !== 'same-origin' || ($_SERVER['HTTP_X_EDUPATH'] ?? '') !== 'web') {
        fail(403, 'FORBIDDEN', 'Permintaan tidak valid.');
    }
}

jsonResponse(['data' => $handlers[$method]()]);
