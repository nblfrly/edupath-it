<?php

declare(strict_types=1);

return [
    '/api/health' => [
        'GET' => static fn(): array => ['status' => 'ok', 'service' => 'web'],
    ],
    '/api/health/db' => [
        'GET' => static function (): array {
            try {
                $result = database()->query('SELECT 1')->fetchColumn();
            } catch (PDOException $error) {
                error_log('MySQL health check failed: ' . $error->getCode());
                $result = false;
            }

            if ((int) $result !== 1) {
                fail(503, 'DATABASE_UNAVAILABLE', 'Database tidak merespons.');
            }

            return ['status' => 'ok', 'service' => 'db'];
        },
    ],
];
