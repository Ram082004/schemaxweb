<?php
/**
 * Router for the LOCAL test server only (`npm run admin`). It makes `php -S` work like Hostinger:
 *
 *   /admin/…    the blog admin (admin/ in this folder)
 *   /api/…      the blog API (api/index.php)
 *   /uploads/…  pictures uploaded in the admin
 *   all else    the built website from build/client/ (`npm run build:local` adds the admin's posts;
 *               a post published after that build is loaded from the API by the page)
 *
 * It also blocks what .htaccess blocks on the real server. Never upload this file.
 */
declare(strict_types=1);

$root = dirname(__DIR__);
$site = $root . '/build/client';
$path = rawurldecode((string)parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH));

// Settings, admin includes, database files, notes and hidden files are never served.
if (str_contains($path, '..') || preg_match('#(^|/)\.|^/config(\.sample)?\.php$|^/admin-settings\.json$|^/admin/inc(/|$)|^/scripts(/|$)|\.(sql|md|log|bak|ini)$#i', $path)) {
    http_response_code(403);
    exit('Forbidden');
}

// The admin and the API: PHP's own server runs the .php files (/api/posts falls back to api/index.php).
// Their other files (CSS, JS, pictures) are sent from here: PHP's own file sending breaks when
// zlib.output_compression is on (MAMP's php.ini), and the browser then gets an empty reply.
if (preg_match('#^/(admin|api)(/|$)#', $path)) {
    if (is_file($root . $path) && strtolower(pathinfo($path, PATHINFO_EXTENSION)) !== 'php') {
        send_file($root . $path);
    }
    return false;
}

// Pictures uploaded in the admin.
if (str_starts_with($path, '/uploads/')) {
    if (is_file($root . $path)) {
        send_file($root . $path);
    }
    http_response_code(404);
    exit('Picture not found');
}

if (!is_dir($site)) {
    local_note(503, 'The website is not built yet', 'Run <code>npm run build:local</code> in the web-tool folder, then reload this page.');
}

// A folder without the closing slash: add it, like Apache does.
$file = $site . $path;
if (is_dir($file) && !str_ends_with($path, '/')) {
    $query = (string)parse_url($_SERVER['REQUEST_URI'] ?? '', PHP_URL_QUERY);
    header('Location: ' . $path . '/' . ($query !== '' ? '?' . $query : ''), true, 301);
    exit;
}
if (is_dir($file)) {
    $file .= 'index.html';
}
if (is_file($file)) {
    send_file($file);
}

// A blog post published after the last build: the SPA page loads it from the API (as .htaccess does).
if (preg_match('#^/(hi/)?blog/[a-z0-9]+(-[a-z0-9]+)*/?$#', $path) && is_file($site . '/__spa-fallback.html')) {
    send_file($site . '/__spa-fallback.html');
}

http_response_code(404);
if (is_file($site . '/404/index.html')) {
    send_file($site . '/404/index.html');
}
exit('Not found');

function send_file(string $file): never
{
    $types = [
        'html' => 'text/html; charset=utf-8', 'css' => 'text/css; charset=utf-8', 'js' => 'text/javascript; charset=utf-8',
        'mjs' => 'text/javascript; charset=utf-8', 'json' => 'application/json', 'webmanifest' => 'application/manifest+json',
        'data' => 'text/x-script', 'xml' => 'application/xml; charset=utf-8', 'txt' => 'text/plain; charset=utf-8',
        'svg' => 'image/svg+xml', 'png' => 'image/png', 'jpg' => 'image/jpeg', 'jpeg' => 'image/jpeg', 'webp' => 'image/webp',
        'gif' => 'image/gif', 'avif' => 'image/avif', 'ico' => 'image/x-icon', 'woff2' => 'font/woff2', 'woff' => 'font/woff',
        'pdf' => 'application/pdf',
    ];
    header('Content-Type: ' . ($types[strtolower(pathinfo($file, PATHINFO_EXTENSION))] ?? 'application/octet-stream'));
    if (!filter_var(ini_get('zlib.output_compression'), FILTER_VALIDATE_BOOLEAN)) {
        header('Content-Length: ' . filesize($file)); // compressed output gets its own length
    }
    header('Cache-Control: no-cache');
    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'HEAD') {
        readfile($file);
    }
    exit;
}

function local_note(int $status, string $title, string $html): never
{
    http_response_code($status);
    header('Content-Type: text/html; charset=utf-8');
    echo '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
        . '<title>' . htmlspecialchars($title) . '</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f4f7f7;'
        . 'font:16px/1.6 system-ui,sans-serif;color:#0f1f1e}main{max-width:560px;margin:1rem;padding:2rem;background:#fff;border:1px solid #dde5e4;'
        . 'border-radius:16px}h1{margin:0 0 .75rem;font-size:1.4rem}code{background:#e6f6f4;padding:.1rem .4rem;border-radius:6px}a{color:#0f766e}'
        . 'small{color:#5b6b6a}</style></head><body><main><h1>' . htmlspecialchars($title) . '</h1><p>' . $html . '</p>'
        . '<small>Local test server (npm run admin)</small></main></body></html>';
    exit;
}
