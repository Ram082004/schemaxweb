<?php
/**
 * Sign-in state and limits. A session is signed in only after the password AND (when it is on)
 * the authenticator code. Changing the password signs out every other session.
 */
declare(strict_types=1);

/** password_verify() runs against this when the username does not exist, so both take the same time. */
const DUMMY_HASH = '$2y$10$8gtTwfATfa3KlQnnOPgIfu5Qdc3.gWjrM5F/yMKyiGL2GbusDM7Ru';

const LOGIN_MAX_PER_IP   = 5;    // wrong passwords per IP ...
const LOGIN_MAX_PER_USER = 10;   // ... and per username ...
const CODE_MAX           = 5;    // wrong authenticator codes per admin ...
const LIMIT_WINDOW       = 900;  // ... in 15 minutes
const PENDING_LIMIT      = 300;  // 5 minutes to type the code after the password

function admin_by_username(string $username): ?array
{
    $st = db()->prepare('SELECT * FROM admin WHERE username = ? LIMIT 1');
    $st->execute([$username]);
    return $st->fetch() ?: null;
}

function admin_by_id(int $id): ?array
{
    $st = db()->prepare('SELECT * FROM admin WHERE id = ? LIMIT 1');
    $st->execute([$id]);
    return $st->fetch() ?: null;
}

function admin_count(): int
{
    return (int)db()->query('SELECT COUNT(*) FROM admin')->fetchColumn();
}

/** Changes whenever the password changes. */
function pw_fingerprint(array $admin): string
{
    return hash('sha256', (string)$admin['password']);
}

/** What is wrong with a new password (an empty list means it is fine). */
function password_problems(string $password, string $again, string $username = ''): array
{
    $problems = [];
    if (mb_strlen($password) < 12) {
        $problems[] = 'The password needs at least 12 characters.';
    }
    if (strlen($password) > 72) {
        $problems[] = 'The password is too long (at most 64 characters).';
    }
    if ($username !== '' && stripos($password, $username) !== false) {
        $problems[] = 'The password must not contain the username.';
    }
    if ($password !== $again) {
        $problems[] = 'The two passwords are not the same.';
    }
    return $problems;
}

/* ---------- limits (small files in data_dir) ---------- */

function rl_path(string $key): string
{
    return data_dir() . '/rl-' . hash('sha256', $key) . '.json';
}

/** The recent tries saved in $json (a file's contents). */
function rl_hits(string $json, int $window): array
{
    $hits = json_decode($json, true);
    $since = time() - $window;
    return array_values(array_filter(is_array($hits) ? $hits : [], fn ($t) => is_int($t) && $t > $since));
}

/** Seconds to wait before the next try, or 0. */
function rl_wait(string $key, int $max, int $window = LIMIT_WINDOW): int
{
    $file = rl_path($key);
    $hits = rl_hits(is_file($file) ? (string)@file_get_contents($file) : '', $window);
    if (count($hits) < $max) {
        return 0;
    }
    sort($hits);
    return max(1, $hits[count($hits) - $max] + $window - time());
}

function rl_hit(string $key, int $window = LIMIT_WINDOW): void
{
    $file = rl_path($key);
    $fh = @fopen($file, 'c+');
    if (!$fh) {
        return;
    }
    flock($fh, LOCK_EX);
    // Read through the locked handle (Windows refuses a second open of a locked file).
    $hits = rl_hits((string)stream_get_contents($fh), $window);
    $hits[] = time();
    ftruncate($fh, 0);
    rewind($fh);
    fwrite($fh, json_encode($hits));
    flock($fh, LOCK_UN);
    fclose($fh);
}

function rl_clear(string $key): void
{
    @unlink(rl_path($key));
}

function wait_text(int $seconds): string
{
    $m = (int)ceil($seconds / 60);
    return $m <= 1 ? '1 minute' : $m . ' minutes';
}

/* ---------- session ---------- */

/** New session id and fresh contents (messages waiting to be shown are kept). */
function session_reset_to(array $values): void
{
    $flash = $_SESSION['flash'] ?? null;
    session_regenerate_id(true);
    $_SESSION = $values + ['csrf' => bin2hex(random_bytes(32))];
    if ($flash) {
        $_SESSION['flash'] = $flash;
    }
}

/** Password was right; the authenticator code is still needed. */
function login_pending(array $admin): void
{
    session_reset_to(['pending' => ['id' => (int)$admin['id'], 'at' => time(), 'pwfp' => pw_fingerprint($admin)]]);
}

function pending_admin(): ?array
{
    $p = $_SESSION['pending'] ?? null;
    if (!is_array($p) || time() - (int)$p['at'] > PENDING_LIMIT) {
        return null;
    }
    $admin = admin_by_id((int)$p['id']);
    if (!$admin || !hash_equals((string)$p['pwfp'], pw_fingerprint($admin))) {
        return null;
    }
    return $admin;
}

/** Signs in, saves the last sign-in and writes it to the activity log ($kind: signin, signin.backup or signin.nocode). */
function login_complete(array $admin, string $kind = 'signin', array $details = []): void
{
    $next = $_SESSION['after_login'] ?? '';
    session_reset_to([
        'admin_id' => (int)$admin['id'],
        'pwfp'     => pw_fingerprint($admin),
        'login_at' => time(),
        'seen_at'  => time(),
    ]);
    admin_note_signin($admin);
    activity_log($kind, $details, $admin);
    redirect(is_string($next) && str_starts_with($next, ADMIN_URL) ? $next : 'index.php');
}

function logout_session(): void
{
    $_SESSION = [];
    if (session_status() === PHP_SESSION_ACTIVE) {
        session_regenerate_id(true);
    }
}

/** The signed-in admin, or null. Checks the time limits and the password fingerprint on every request. */
function current_admin(): ?array
{
    static $cache = false;
    if ($cache !== false) {
        return $cache;
    }
    $cache = null;
    $id = (int)($_SESSION['admin_id'] ?? 0);
    if ($id <= 0) {
        return null;
    }
    $now = time();
    $seen = (int)($_SESSION['seen_at'] ?? 0);
    $loginAt = (int)($_SESSION['login_at'] ?? 0);
    if ($now - $seen > IDLE_LIMIT || $now - $loginAt > MAX_SESSION) {
        $max = $now - $loginAt > MAX_SESSION;
        logout_session();
        activity_log('signout.idle', ['why' => $max ? 'max' : 'idle', 'last' => $seen], admin_by_id($id));
        flash($max ? 'You were signed out after 12 hours. Sign in again.' : 'You were signed out after a period of inactivity. Sign in again.', 'warn');
        return null;
    }
    $admin = admin_by_id($id);
    // Signed out when the admin was deleted, the password changed, or another admin reset their two-step login.
    if (!$admin || !hash_equals((string)($_SESSION['pwfp'] ?? ''), pw_fingerprint($admin))
        || $loginAt <= (int)(admin_meta($id)['out'] ?? 0)) {
        logout_session();
        return null;
    }
    $_SESSION['seen_at'] = $now;
    return $cache = $admin;
}

function two_step_required(): bool
{
    return (bool)config('require_2fa', true);
}

/**
 * Stops the page unless an admin is signed in. While the admin still has a temporary password from
 * another admin, or two-step login is required but not set up, only the Account page opens.
 */
function require_admin(bool $accountPage = false): array
{
    $admin = current_admin();
    if (!$admin) {
        if (!is_post() && str_starts_with((string)($_SERVER['REQUEST_URI'] ?? ''), ADMIN_URL)) {
            $_SESSION['after_login'] = (string)$_SERVER['REQUEST_URI'];
        }
        if (str_contains((string)($_SERVER['HTTP_ACCEPT'] ?? ''), 'application/json')) {
            deny(401, 'You are signed out. Sign in again in another tab, then retry.');
        }
        redirect('login.php');
    }
    if (!$accountPage && temp_password_state($admin) !== '') {
        flash('Choose your own password first: the one you signed in with is a temporary password from another admin.', 'warn');
        redirect('account.php');
    }
    if (!$accountPage && two_step_required() && !(int)$admin['totp_enabled']) {
        flash('Turn on two-step login to continue. It keeps the admin safe even if your password leaks.', 'warn');
        redirect('account.php');
    }
    return $admin;
}
