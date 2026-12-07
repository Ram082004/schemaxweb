<?php
/**
 * Loaded first by every admin page: settings, database, session, security headers and the
 * CSRF check for every POST. Nothing in admin/inc/ can be opened from a browser (.htaccess).
 */
declare(strict_types=1);

if (PHP_VERSION_ID < 80000) {
    http_response_code(500);
    exit('The admin needs PHP 8.0 or newer (hPanel → Advanced → PHP Configuration).');
}

date_default_timezone_set('Asia/Kolkata');
ini_set('display_errors', '0');

/** The folder that holds admin/: public_html on Hostinger, web-tool/ on your computer. */
define('SITE_ROOT', dirname(__DIR__, 2));

/** URL of the admin folder, e.g. "/admin/". Works in a sub-folder too. */
define('ADMIN_URL', rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/admin/index.php')), '/') . '/');

/** URL of the site root, e.g. "/". */
define('SITE_URL', rtrim(str_replace('\\', '/', dirname(ADMIN_URL)), '/') . '/');

const IDLE_LIMIT  = 3600;       // signed out after 1 hour without activity
const MAX_SESSION = 12 * 3600;  // and always after 12 hours

require __DIR__ . '/totp.php';
require __DIR__ . '/auth.php';
require __DIR__ . '/activity.php';
require __DIR__ . '/admins.php';
require __DIR__ . '/layout.php';

/**
 * config.php sits one level above public_html (never inside it). For local testing it can sit
 * next to admin/ instead; .htaccess blocks it there.
 */
function config(?string $key = null, mixed $default = null): mixed
{
    static $cfg = null;
    if ($cfg === null) {
        $cfg = [];
        if ($file = config_file()) {
            $loaded = require $file;
            $cfg = is_array($loaded) ? $loaded : [];
        }
    }
    return $key === null ? $cfg : ($cfg[$key] ?? $default);
}

/** The config.php in use (outside public_html, or next to admin/ when testing), or null. */
function config_file(): ?string
{
    foreach ([dirname(SITE_ROOT) . '/config.php', SITE_ROOT . '/config.php'] as $file) {
        if (is_file($file)) {
            return $file;
        }
    }
    return null;
}

function db(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }
    if (!config('db')) {
        fail_page('config.php is missing or has no database name. Copy config.sample.php to config.php and fill it in.');
    }
    $dsn = sprintf(
        'mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4',
        (string)config('host', 'localhost'),
        (int)config('port', 3306),
        (string)config('db')
    );
    try {
        $pdo = new PDO($dsn, (string)config('user', ''), (string)config('pass', ''), [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        ]);
        // Dates in the tables are India time, the same as the admin's clock.
        $pdo->exec("SET time_zone = '+05:30'");
    } catch (PDOException $e) {
        error_log('admin db: ' . $e->getMessage());
        fail_page('Cannot connect to the database. Check the database settings in config.php.');
    }
    return $pdo;
}

function is_https(): bool
{
    return (!empty($_SERVER['HTTPS']) && strtolower((string)$_SERVER['HTTPS']) !== 'off')
        || (string)($_SERVER['SERVER_PORT'] ?? '') === '443'
        // Behind the host's proxy / CDN the request can reach PHP as plain http. Its https note is trusted only to
        // make the session cookie Secure and send HSTS: a faked header can only make the attacker's own cookie stricter.
        || strtolower((string)($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '')) === 'https';
}

function client_ip(): string
{
    // REMOTE_ADDR only: forwarded headers can be faked to dodge the sign-in limits.
    return (string)($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0');
}

function e(mixed $value): string
{
    return htmlspecialchars((string)$value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function redirect(string $to): void
{
    header('Location: ' . (preg_match('#^(https?:)?/#', $to) ? $to : ADMIN_URL . $to), true, 303);
    exit;
}

function flash(string $message, string $type = 'ok'): void
{
    $_SESSION['flash'][] = [$type, $message];
}

function take_flash(): array
{
    $list = $_SESSION['flash'] ?? [];
    unset($_SESSION['flash']);
    return is_array($list) ? $list : [];
}

function is_post(): bool
{
    return ($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST';
}

function post_str(string $key, int $max = 10000): string
{
    $v = $_POST[$key] ?? '';
    return is_string($v) ? mb_substr(trim($v), 0, $max) : '';
}

/** Private folder for sign-in counters (outside the website when possible). */
function data_dir(): string
{
    static $dir = null;
    if ($dir !== null) {
        return $dir;
    }
    $dir = (string)config('data_dir', '');
    if ($dir === '') {
        // Next to config.php (outside public_html), not the server's shared temp folder: on shared hosting other
        // accounts could reach that, and these files hold the sign-in limits and the codes already used.
        $cfg = config_file();
        $dir = $cfg ? dirname($cfg) . '/admin-data/private'
            : rtrim(sys_get_temp_dir(), '/\\') . '/schemax-admin-' . substr(hash('sha256', SITE_ROOT), 0, 12);
    }
    if (!is_dir($dir) && !@mkdir($dir, 0700, true) && !is_dir($dir)) {
        fail_page('Cannot create the admin data folder. Set data_dir in config.php to a writable folder.');
    }
    // In case the folder ever sits inside the website: nothing in it can be opened from a browser.
    foreach ([$dir, dirname($dir)] as $d) {
        if (str_contains($d, 'admin-data') && !is_file($d . '/.htaccess')) {
            @file_put_contents($d . '/.htaccess', "Require all denied\n");
        }
    }
    return $dir;
}

function send_security_headers(): void
{
    header_remove('X-Powered-By'); // do not tell the world the PHP version
    header("Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'");
    header('X-Frame-Options: DENY');
    header('X-Content-Type-Options: nosniff');
    header('Referrer-Policy: same-origin');
    header('Cross-Origin-Opener-Policy: same-origin');
    header('Permissions-Policy: camera=(), microphone=(), geolocation=()');
    header('X-Robots-Tag: noindex, nofollow');
    header('Cache-Control: no-store, max-age=0');
    if (is_https()) {
        header('Strict-Transport-Security: max-age=31536000');
    }
}

function start_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    ini_set('session.use_trans_sid', '0');
    ini_set('session.gc_maxlifetime', (string)MAX_SESSION);
    session_name('sx_admin');
    session_set_cookie_params([
        'lifetime' => 0,
        'path'     => ADMIN_URL,
        'secure'   => is_https(),
        'httponly' => true,
        'samesite' => 'Strict',
    ]);
    session_start();
}

function csrf_token(): string
{
    if (empty($_SESSION['csrf']) || !is_string($_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf'];
}

function csrf_field(): string
{
    return '<input type="hidden" name="csrf" value="' . e(csrf_token()) . '">';
}

/** Every POST must come from this site and carry the form token. */
function check_post_request(): void
{
    if (!is_post()) {
        return;
    }
    if (empty($_POST) && empty($_FILES) && (int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 0) {
        deny(413, 'That was too large to send. Use a smaller picture (up to ' . upload_limit_mb() . ' MB).');
    }
    $origin = (string)($_SERVER['HTTP_ORIGIN'] ?? '');
    if ($origin !== '' && $origin !== 'null') {
        $host = (string)parse_url($origin, PHP_URL_HOST);
        $port = parse_url($origin, PHP_URL_PORT);
        if (strcasecmp($host . ($port ? ':' . $port : ''), (string)($_SERVER['HTTP_HOST'] ?? '')) !== 0) {
            deny(403, 'Request blocked: it did not come from this admin.');
        }
    }
    $sent = $_POST['csrf'] ?? ($_SERVER['HTTP_X_CSRF_TOKEN'] ?? '');
    if (!is_string($sent) || empty($_SESSION['csrf']) || !hash_equals((string)$_SESSION['csrf'], $sent)) {
        deny(403, 'This form has expired. Go back, reload the page and try again.');
    }
}

function upload_limit_mb(): int
{
    return max(1, (int)config('upload_max_mb', 5));
}

function deny(int $status, string $message): void
{
    http_response_code($status);
    if (str_contains((string)($_SERVER['HTTP_ACCEPT'] ?? ''), 'application/json')) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['ok' => false, 'error' => $message]);
        exit;
    }
    page_start('Error');
    echo '<div class="card narrow"><h1>Something went wrong</h1><p>' . e($message) . '</p><p><a class="btn" href="' . e(ADMIN_URL) . '">Back to the admin</a></p></div>';
    page_end();
    exit;
}

function fail_page(string $message): void
{
    deny(500, $message);
}

// The n8n address (n8n.php) is called by n8n, not by a browser: no session, it checks its own key.
if (!defined('ADMIN_HOOK')) {
    send_security_headers();
    start_session();
    check_post_request();
}
