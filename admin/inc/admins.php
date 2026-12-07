<?php
/**
 * Admin users: extra facts about each admin that the admin table has no columns for, kept in
 * admin-data/admins.json next to config.php (the database is not changed):
 *   last     the last sign-in (time, IP, browser)
 *   temp     fingerprint of a temporary password made by another admin, and temp_at, when it was made;
 *            while it is the admin's password, only the Account page opens (to choose their own)
 *   out      "signed out everywhere" time: sessions that started before it are ended
 * Also: the rules for usernames and names, and the code check that confirms changes to admins.
 */
declare(strict_types=1);

const TEMP_PW_DAYS = 7;    // a temporary password works for 7 days
const STEPUP_TTL   = 600;  // after a right code, changes to admins need no code for 10 minutes

function admin_meta_file(): string
{
    return admin_data_dir() . '/admins.json';
}

/** Every admin's entry in admins.json, keyed by id ("3" => [...]). */
function admin_meta_all(): array
{
    $fh = @fopen(admin_meta_file(), 'r');
    if (!$fh) {
        return [];
    }
    flock($fh, LOCK_SH);
    $all = json_decode((string)stream_get_contents($fh), true);
    flock($fh, LOCK_UN);
    fclose($fh);
    return is_array($all) ? $all : [];
}

function admin_meta(int $id): array
{
    $m = admin_meta_all()[(string)$id] ?? [];
    return is_array($m) ? $m : [];
}

/** Changes one admin's entry under a lock. $change gets the entry and returns the new one, or null to remove it. */
function admin_meta_update(int $id, callable $change): void
{
    $fh = @fopen(admin_meta_file(), 'c+');
    if (!$fh) {
        error_log('admin: cannot write ' . admin_meta_file());
        return;
    }
    flock($fh, LOCK_EX);
    $all = json_decode((string)stream_get_contents($fh), true);
    $all = is_array($all) ? $all : [];
    $key = (string)$id;
    $new = $change(is_array($all[$key] ?? null) ? $all[$key] : []);
    if ($new === null) {
        unset($all[$key]);
    } else {
        $all[$key] = $new;
    }
    ftruncate($fh, 0);
    rewind($fh);
    fwrite($fh, (string)json_encode($all, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE));
    fflush($fh);
    flock($fh, LOCK_UN);
    fclose($fh);
}

/** Saves the last sign-in of an admin. */
function admin_note_signin(array $admin): void
{
    $last = ['t' => time(), 'ip' => client_ip(), 'ua' => ua_short((string)($_SERVER['HTTP_USER_AGENT'] ?? ''))];
    admin_meta_update((int)$admin['id'], fn (array $m) => ['user' => (string)$admin['username'], 'last' => $last] + $m);
}

/** A new admin, or one whose password was reset: $hash is the temporary password's hash. */
function temp_password_set(array $admin, string $hash, bool $fresh = false): void
{
    $temp = ['user' => (string)$admin['username'], 'temp' => pw_fingerprint(['password' => $hash]), 'temp_at' => time()];
    // A new admin starts clean (MySQL can hand out the id of a deleted admin again).
    admin_meta_update((int)$admin['id'], fn (array $m) => $fresh ? $temp : $temp + $m);
}

/** '' (own password), 'active' (a temporary one, still valid) or 'expired' (older than 7 days). */
function temp_password_state(array $admin): string
{
    $m = admin_meta((int)$admin['id']);
    if (empty($m['temp']) || !hash_equals((string)$m['temp'], pw_fingerprint($admin))) {
        return '';
    }
    return time() - (int)($m['temp_at'] ?? 0) > TEMP_PW_DAYS * 86400 ? 'expired' : 'active';
}

/** Days (at least 1) until a temporary password stops working. */
function temp_password_days_left(array $meta): int
{
    return max(1, (int)ceil(((int)($meta['temp_at'] ?? 0) + TEMP_PW_DAYS * 86400 - time()) / 86400));
}

function temp_password_clear(int $id): void
{
    admin_meta_update($id, function (array $m) {
        unset($m['temp'], $m['temp_at']);
        return $m;
    });
}

/** Ends every session of this admin (they sign in again). */
function admin_sign_out_everywhere(int $id): void
{
    admin_meta_update($id, fn (array $m) => ['out' => time()] + $m);
}

/** A temporary password like "Rk7m-2pQx-9qa4-Lm3t": 16 random letters and digits (no 0/O, 1/l/I). */
function temp_password_new(string $username): string
{
    $alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
    do {
        $groups = [];
        for ($g = 0; $g < 4; $g++) {
            $s = '';
            for ($i = 0; $i < 4; $i++) {
                $s .= $alphabet[random_int(0, strlen($alphabet) - 1)];
            }
            $groups[] = $s;
        }
        $pw = implode('-', $groups);
    } while (password_problems($pw, $pw, $username));
    return $pw;
}

/** What is wrong with a username and name (an empty list means they are fine). */
function admin_form_problems(string $username, string $name, int $exceptId = 0): array
{
    $errors = [];
    if (!preg_match('/^[A-Za-z0-9._-]{3,50}$/', $username)) {
        $errors[] = 'Username: 3–50 letters, digits, dots, hyphens or underscores (no spaces).';
    } elseif (($other = admin_by_username($username)) && (int)$other['id'] !== $exceptId) {
        $errors[] = 'The username "' . $username . '" is already used by another admin.';
    }
    if (mb_strlen($name) > 20 || preg_match('/[\p{C}<>]/u', $name)) {
        $errors[] = 'Name: up to 20 characters, without < or >.';
    }
    return $errors;
}

/** Seconds left in which changes to admins need no code (0 = a code is needed). */
function stepup_left(): int
{
    return max(0, STEPUP_TTL - (time() - (int)($_SESSION['stepup_at'] ?? 0)));
}

/**
 * Confirms a change to admins with the signed-in admin's own authenticator code (not a backup code).
 * A right code is trusted for 10 minutes. Returns the problem, or null when the change may go ahead.
 * Wrong codes count towards the same limit as signing in (5 in 15 minutes).
 */
function stepup_check(array $me, string $code): ?string
{
    if (stepup_left() > 0) {
        return null;
    }
    $id = (int)$me['id'];
    if (!(int)$me['totp_enabled']) {
        return 'Turn on two-step login on your Account page first.';
    }
    if (($wait = rl_wait('code-admin:' . $id, CODE_MAX)) > 0) {
        return 'Too many wrong codes. Wait ' . wait_text($wait) . ' and try again.';
    }
    $code = (string)preg_replace('/\s+/', '', $code);
    if ($code === '') {
        return 'Type the 6-digit code from your authenticator app.';
    }
    $secret = open_secret($me['totp_secret'], $id);
    if ($secret === null) {
        return 'The admin cannot read your authenticator key: app_key in config.php is missing or was changed.';
    }
    $step = totp_match($secret, $code, totp_last_step($id));
    if ($step === null) {
        rl_hit('code-admin:' . $id);
        activity_log('admin.wrong_code', [], $me);
        return 'That code is not right. Type the newest 6-digit code from your authenticator app (each code works once).';
    }
    totp_save_step($id, $step);
    rl_clear('code-admin:' . $id);
    $_SESSION['stepup_at'] = time();
    return null;
}
