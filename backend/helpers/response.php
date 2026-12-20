<?php

declare(strict_types=1);

function jsonResponse(array $payload, int $status = 200): void
{
    $body = json_encode($payload, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE);
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    echo $body;
    exit;
}

function fail(int $status, string $code, string $message): void
{
    jsonResponse(['error' => ['code' => $code, 'message' => $message]], $status);
}
