<?php
// Router for /api/* (see .htaccess). Returns JSON only, never HTML.
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

function json_out(array $data, int $status = 200): void {
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

$path = trim(parse_url($_SERVER['REQUEST_URI'] ?? '', PHP_URL_PATH) ?? '', '/');
$path = preg_replace('#^api/?#', '', $path);
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

switch (true) {
    case $path === 'health' && $method === 'GET':
        json_out(['ok' => true]);

    // Task 2 (blog): add 'posts' and 'posts/{slug}' here.

    default:
        json_out(['ok' => false, 'error' => 'Not found'], 404);
}
