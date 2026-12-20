<?php

declare(strict_types=1);

function field(array $input, string $key, int $limit): string
{
    $value = $input[$key] ?? null;
    if (!is_string($value) || trim($value) === '' || strlen($value) > $limit) {
        fail(422, 'INVALID_FIELD', "Periksa isian $key (maksimal $limit byte).");
    }
    return trim($value);
}

function jsonInput(): array
{
    $type = explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0];
    if (strtolower(trim($type)) !== 'application/json') {
        fail(415, 'UNSUPPORTED_MEDIA_TYPE', 'Gunakan application/json.');
    }

    try {
        $input = json_decode(file_get_contents('php://input'), false, 64, JSON_THROW_ON_ERROR);
    } catch (JsonException $error) {
        fail(400, 'INVALID_JSON', 'Format JSON tidak valid.');
    }

    if (!is_object($input)) {
        fail(422, 'INVALID_INPUT', 'Masukan harus berupa objek JSON.');
    }

    return (array) $input;
}

function positiveId(mixed $value): int
{
    $validType = is_int($value) || is_string($value);
    $options = ['options' => ['min_range' => 1]];

    if (!$validType || filter_var($value, FILTER_VALIDATE_INT, $options) === false) {
        fail(422, 'INVALID_ID', 'ID harus berupa bilangan bulat positif.');
    }

    return (int) $value;
}
