<?php
/**
 * Authenticator-app codes (TOTP, RFC 6238: 6 digits, 30 seconds, SHA-1), the same codes as
 * Google Authenticator, Microsoft Authenticator, Authy and 2FAS show.
 *
 * The secret is stored encrypted (AES-256-GCM with app_key from config.php), so a copy of the
 * database alone cannot produce codes.
 */
declare(strict_types=1);

const TOTP_ISSUER = 'Schemax Admin';
const B32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

function b32_encode(string $bin): string
{
    if ($bin === '') {
        return '';
    }
    $bits = '';
    foreach (str_split($bin) as $c) {
        $bits .= str_pad(decbin(ord($c)), 8, '0', STR_PAD_LEFT);
    }
    $out = '';
    foreach (str_split($bits, 5) as $chunk) {
        $out .= B32_ALPHABET[bindec(str_pad($chunk, 5, '0'))];
    }
    return $out;
}

function b32_decode(string $text): string
{
    $text = strtoupper((string)preg_replace('/[^A-Za-z2-7]/', '', $text));
    if ($text === '') {
        return '';
    }
    $bits = '';
    foreach (str_split($text) as $c) {
        $bits .= str_pad(decbin(strpos(B32_ALPHABET, $c)), 5, '0', STR_PAD_LEFT);
    }
    $out = '';
    foreach (str_split($bits, 8) as $byte) {
        if (strlen($byte) === 8) {
            $out .= chr(bindec($byte));
        }
    }
    return $out;
}

/** A new random secret, as the Base32 text the app's "enter key" screen expects (32 letters). */
function totp_new_secret(): string
{
    return b32_encode(random_bytes(20));
}

function totp_code(string $secret, int $step): string
{
    $hash = hash_hmac('sha1', pack('N2', 0, $step), $secret, true);
    $o = ord($hash[19]) & 0x0f;
    $n = ((ord($hash[$o]) & 0x7f) << 24) | (ord($hash[$o + 1]) << 16) | (ord($hash[$o + 2]) << 8) | ord($hash[$o + 3]);
    return str_pad((string)($n % 1000000), 6, '0', STR_PAD_LEFT);
}

/**
 * The 30-second step the code belongs to, or null. Accepts the current step and one either
 * side (phone clocks drift), but never a step at or before $after: a code works only once.
 */
function totp_match(string $secret, string $code, int $after = 0): ?int
{
    $code = (string)preg_replace('/\s+/', '', $code);
    if ($secret === '' || !preg_match('/^\d{6}$/', $code)) {
        return null;
    }
    $now = intdiv(time(), 30);
    foreach ([0, -1, 1] as $d) {
        $step = $now + $d;
        if ($step > $after && hash_equals(totp_code($secret, $step), $code)) {
            return $step;
        }
    }
    return null;
}

function totp_uri(string $b32, string $username): string
{
    return 'otpauth://totp/' . rawurlencode(TOTP_ISSUER . ':' . $username)
        . '?secret=' . $b32 . '&issuer=' . rawurlencode(TOTP_ISSUER) . '&algorithm=SHA1&digits=6&period=30';
}

/** The 32-byte key from config.php, or null when it is missing or not valid. */
function app_key(): ?string
{
    $key = base64_decode((string)config('app_key', ''), true);
    return ($key !== false && strlen($key) === 32) ? $key : null;
}

/** Encrypts a Base32 secret for the admin.totp_secret column (64 characters). */
function seal_secret(string $b32, int $adminId): string
{
    $key = app_key();
    if ($key === null) {
        throw new RuntimeException('app_key missing in config.php');
    }
    $iv = random_bytes(12);
    $tag = '';
    $ct = openssl_encrypt(b32_decode($b32), 'aes-256-gcm', $key, OPENSSL_RAW_DATA, $iv, $tag, 'totp:' . $adminId, 16);
    if ($ct === false) {
        throw new RuntimeException('encryption failed');
    }
    return base64_encode($iv . $tag . $ct);
}

/** The raw secret from admin.totp_secret, or null if it cannot be read (wrong or missing app_key). */
function open_secret(?string $stored, int $adminId): ?string
{
    $key = app_key();
    $raw = base64_decode((string)$stored, true);
    if ($key === null || $raw === false || strlen($raw) < 29) {
        return null;
    }
    $plain = openssl_decrypt(substr($raw, 28), 'aes-256-gcm', $key, OPENSSL_RAW_DATA, substr($raw, 0, 12), substr($raw, 12, 16), 'totp:' . $adminId);
    return $plain === false ? null : $plain;
}

/** The last step used by this admin, so the same code cannot be used twice. */
function totp_last_step(int $adminId): int
{
    $file = data_dir() . '/totp-' . $adminId . '.txt';
    return is_file($file) ? (int)file_get_contents($file) : 0;
}

function totp_save_step(int $adminId, int $step): void
{
    file_put_contents(data_dir() . '/totp-' . $adminId . '.txt', (string)$step, LOCK_EX);
}

/** Eight one-time codes like "k7m2p-x9qa4", for when the phone is lost. */
function backup_codes_new(int $count = 8): array
{
    $alphabet = '23456789abcdefghjkmnpqrstuvwxyz';
    $codes = [];
    for ($i = 0; $i < $count; $i++) {
        $c = '';
        for ($j = 0; $j < 10; $j++) {
            $c .= $alphabet[random_int(0, strlen($alphabet) - 1)];
        }
        $codes[] = substr($c, 0, 5) . '-' . substr($c, 5);
    }
    return $codes;
}

function backup_code_norm(string $code): string
{
    return strtolower((string)preg_replace('/[^A-Za-z0-9]/', '', $code));
}

/** JSON for the admin.backup_codes column: only hashes are stored. */
function backup_codes_hash(array $codes): string
{
    return json_encode(array_map(fn ($c) => password_hash(backup_code_norm($c), PASSWORD_DEFAULT), $codes));
}

function backup_codes_left(?string $json): int
{
    $list = json_decode((string)$json, true);
    return is_array($list) ? count($list) : 0;
}

/** Uses up a backup code. Returns true if it matched (it is then removed). */
function backup_code_use(array $admin, string $code): bool
{
    $norm = backup_code_norm($code);
    $list = json_decode((string)$admin['backup_codes'], true);
    if (strlen($norm) !== 10 || !is_array($list)) {
        return false;
    }
    foreach ($list as $i => $hash) {
        if (is_string($hash) && password_verify($norm, $hash)) {
            unset($list[$i]);
            db()->prepare('UPDATE admin SET backup_codes = ? WHERE id = ?')
                ->execute([json_encode(array_values($list)), $admin['id']]);
            return true;
        }
    }
    return false;
}
