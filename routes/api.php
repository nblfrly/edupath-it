<?php
declare(strict_types=1);

use App\Controllers\AuthController;
use App\Controllers\ProgramController;
use App\Core\Router;

/** @var Router $router */
$auth = new AuthController();

$router->get('/api/session', [$auth, 'session']);
$router->post('/api/auth/register', [$auth, 'register']);
$router->post('/api/auth/login', [$auth, 'login']);
$router->post('/api/auth/logout', [$auth, 'logout']);

$programs = new ProgramController();

// Public program endpoints
$router->get('/api/programs', [$programs, 'index']);
$router->get('/api/programs/{id}', [$programs, 'show']);

// Admin program endpoints
$router->post('/api/admin/programs', [$programs, 'create']);
$router->put('/api/admin/programs/{id}', [$programs, 'update']);
$router->delete('/api/admin/programs/{id}', [$programs, 'delete']);
