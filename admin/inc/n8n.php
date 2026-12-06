<?php
/**
 * n8n automation: n8n (or any tool) sends a new post to /admin/n8n.php with a secret key.
 * The settings live in admin-settings.json next to config.php (outside public_html), not in the database:
 * the tables stay as they are. Only a hash of the key is kept; the key itself is shown once.
 */
declare(strict_types=1);

const N8N_HEADER = 'X-Api-Key';

function settings_path(): string
{
    $cfg = config_file();
    return ($cfg ? dirname($cfg) : data_dir()) . '/admin-settings.json';
}

/** n8n settings, with defaults for anything not saved yet. */
function n8n_settings(): array
{
    $saved = [];
    $file = settings_path();
    if (is_file($file)) {
        $all = json_decode((string)@file_get_contents($file), true);
        $saved = is_array($all['n8n'] ?? null) ? $all['n8n'] : [];
    }
    $s = $saved + [
        'enabled'   => false,
        'category'  => CATEGORIES[0],
        'status'    => 'draft',
        'key_hash'  => '',
        'key_hint'  => '',
        'key_made'  => '',
        'last_used' => '',
        'last_post' => '',
    ];
    if (!in_array($s['category'], CATEGORIES, true)) {
        $s['category'] = CATEGORIES[0];
    }
    $s['status'] = $s['status'] === 'published' ? 'published' : 'draft';
    return $s;
}

function n8n_save(array $s): void
{
    $file = settings_path();
    $all = is_file($file) ? (json_decode((string)@file_get_contents($file), true) ?: []) : [];
    $all['n8n'] = $s;
    if (@file_put_contents($file, json_encode($all, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE), LOCK_EX) === false) {
        throw new RuntimeException('Cannot write ' . basename($file) . ' next to config.php. Make that folder writable.');
    }
    @chmod($file, 0600);
}

/** Makes a new key, keeps its hash, and returns the key (shown to the admin once). */
function n8n_new_key(array &$s): string
{
    $key = 'sxn8n_' . bin2hex(random_bytes(24));
    $s['key_hash'] = hash('sha256', $key);
    $s['key_hint'] = substr($key, -4);
    $s['key_made'] = date('Y-m-d H:i:s');
    return $key;
}

function n8n_key_ok(array $s, string $sent): bool
{
    return $s['key_hash'] !== '' && $sent !== '' && hash_equals($s['key_hash'], hash('sha256', $sent));
}

/** "https://schemaxsolutions.com": this server as the browser (or n8n) reached it. */
function site_origin(): string
{
    return (is_https() ? 'https://' : 'http://') . preg_replace('/[^A-Za-z0-9.:\[\]-]/', '', (string)($_SERVER['HTTP_HOST'] ?? ''));
}

/** Full address n8n posts to, e.g. https://schemaxsolutions.com/admin/n8n.php */
function n8n_url(): string
{
    return site_origin() . ADMIN_URL . 'n8n.php';
}

/** A free address for a post from n8n: the slug as sent (or made from the title), with -2, -3 … if it is taken. */
function n8n_free_slug(string $slug): string
{
    $slug = substr($slug, 0, 190);
    $try = $slug;
    for ($n = 2; post_with_slug($try, 0); $n++) {
        $try = $slug . '-' . $n;
    }
    return $try;
}
