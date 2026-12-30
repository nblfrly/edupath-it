<?php

declare(strict_types=1);

require_once __DIR__ . '/modules/auth.php';
require_once __DIR__ . '/modules/catalog.php';
require_once __DIR__ . '/modules/progress.php';
require_once __DIR__ . '/modules/reviews.php';
require_once __DIR__ . '/modules/dashboard.php';
require_once __DIR__ . '/modules/users.php';

return [
    '/api/session' => [
        'GET' => fn() => ['user' => profile()],
        'POST' => fn() => authenticate(false),
        'DELETE' => 'logout',
    ],
    '/api/password' => ['PUT' => 'changePassword'],
    '/api/users' => ['POST' => fn() => authenticate(true)],
    '/api/catalog' => ['GET' => 'catalog'],
    '/api/progress' => ['PUT' => 'updateProgress'],
    '/api/reviews/quota' => ['GET' => 'reviewQuota'],
    '/api/reviews' => ['GET' => 'reviews', 'POST' => 'reviewCv', 'DELETE' => 'deleteReview'],
    '/api/admin' => ['GET' => 'dashboard'],
    '/api/admin/users' => ['GET' => 'listUsers', 'PUT' => 'changeUserRole'],
    '/api/admin/programs' => ['POST' => 'saveProgram', 'PUT' => 'saveProgram', 'DELETE' => 'archiveProgram'],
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
