<?php
/**
 * Activity log: who did what in the admin, and when. One line of JSON per event in
 * admin-data/activity/YYYY-MM.jsonl next to config.php (outside public_html on Hostinger).
 * Files older than 12 months are removed. Passwords, codes and keys are never written here.
 * The database is not used.
 */
declare(strict_types=1);

const LOG_KEEP_MONTHS = 12;
const LOG_PER_PAGE    = 50;
const LOG_MAX_BYTES   = 20 * 1024 * 1024; // a month file above this keeps only real changes (no failed sign-ins)

/** Filter chips of the Activity log page. "failed" is every event that went wrong, of any kind. */
const LOG_GROUPS = [
    ''         => 'All',
    'signin'   => 'Sign-ins',
    'posts'    => 'Posts & n8n',
    'admins'   => 'Admin users',
    'security' => 'Account security',
    'failed'   => 'Failed',
];

/** [group, tone, icon] of each kind of event. Tone: ok (green), warn (amber), bad (red, "Failed"), '' (plain). */
const LOG_KINDS = [
    'signin'                 => ['signin', 'ok', 'login'],
    'signin.backup'          => ['signin', 'warn', 'key'],
    'signin.nocode'          => ['signin', 'warn', 'login'],
    'signin.wrong_password'  => ['signin', 'bad', 'lock'],
    'signin.unknown_user'    => ['signin', 'bad', 'user'],
    'signin.wrong_code'      => ['signin', 'bad', 'phone'],
    'signin.locked'          => ['signin', 'bad', 'alert'],
    'signin.temp_expired'    => ['signin', 'bad', 'clock'],
    'signout'                => ['signin', '', 'logout'],
    'signout.idle'           => ['signin', '', 'clock'],
    'post.create'            => ['posts', '', 'new'],
    'post.publish_new'       => ['posts', 'ok', 'globe'],
    'post.edit'              => ['posts', '', 'edit'],
    'post.publish'           => ['posts', 'ok', 'globe'],
    'post.unpublish'         => ['posts', 'warn', 'posts'],
    'post.delete'            => ['posts', 'warn', 'trash'],
    'n8n.post'               => ['posts', '', 'flow'],
    'n8n.settings'           => ['posts', '', 'flow'],
    'n8n.off'                => ['posts', 'warn', 'flow'],
    'n8n.key'                => ['posts', 'warn', 'key'],
    'account.2fa_on'         => ['security', 'ok', 'shield'],
    'account.codes'          => ['security', '', 'key'],
    'account.2fa_off'        => ['security', 'warn', 'phone'],
    'account.password'       => ['security', 'ok', 'lock'],
    'account.wrong_password' => ['security', 'bad', 'lock'],
    'account.wrong_code'     => ['security', 'bad', 'phone'],
    'admin.first'            => ['admins', 'ok', 'user-plus'],
    'admin.create'           => ['admins', 'ok', 'user-plus'],
    'admin.edit'             => ['admins', '', 'edit'],
    'admin.password'         => ['admins', 'warn', 'key'],
    'admin.2fa_reset'        => ['admins', 'warn', 'phone'],
    'admin.delete'           => ['admins', 'warn', 'trash'],
    'admin.wrong_code'       => ['admins', 'bad', 'shield'],
];

/** Private folder next to config.php for the activity log and admins.json. */
function admin_data_dir(): string
{
    static $dir = null;
    if ($dir === null) {
        $file = config_file();
        $dir = ($file ? dirname($file) : data_dir()) . '/admin-data';
        if (!is_dir($dir) && @mkdir($dir, 0700, true)) {
            // In case it ever sits inside the website: nothing in it can be opened from a browser.
            @file_put_contents($dir . '/.htaccess', "Require all denied\n");
        }
    }
    return $dir;
}

function activity_dir(): string
{
    return admin_data_dir() . '/activity';
}

/**
 * Writes one event. $actor is the admin who did it (a row of the admin table), ['username' => 'n8n'],
 * or null when nobody is known (a username that does not exist). Never stops the page: a failed write
 * goes to the PHP error log only.
 */
function activity_log(string $kind, array $details = [], ?array $actor = null): void
{
    try {
        $dir = activity_dir();
        if (!is_dir($dir) && !@mkdir($dir, 0700, true) && !is_dir($dir)) {
            throw new RuntimeException('cannot create ' . $dir);
        }
        $file = $dir . '/' . date('Y-m') . '.jsonl';
        $isNew = !is_file($file);
        if (!$isNew && (LOG_KINDS[$kind][1] ?? '') === 'bad' && @filesize($file) > LOG_MAX_BYTES) {
            return; // a flood of failed sign-ins must not fill the disk
        }
        $username = (string)($actor['username'] ?? '');
        $entry = [
            't'  => time(),
            'k'  => $kind,
            'id' => (int)($actor['id'] ?? 0),
            'u'  => $username,
            'n'  => (string)(($actor['name'] ?? '') ?: $username),
            'ip' => client_ip(),
            'ua' => ua_short((string)($_SERVER['HTTP_USER_AGENT'] ?? '')),
            'd'  => $details,
        ];
        $line = json_encode($entry, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
        if ($line === false || @file_put_contents($file, $line . "\n", FILE_APPEND | LOCK_EX) === false) {
            throw new RuntimeException('cannot write ' . $file);
        }
        if ($isNew) {
            activity_prune();
        }
    } catch (Throwable $e) {
        error_log('admin activity log: ' . $e->getMessage());
    }
}

/** Removes month files older than 12 months (runs when a new month's file is started). */
function activity_prune(): void
{
    $oldest = date('Y-m', strtotime('first day of -' . (LOG_KEEP_MONTHS - 1) . ' months'));
    foreach (activity_months() as $m) {
        if ($m < $oldest) {
            @unlink(activity_dir() . '/' . $m . '.jsonl');
        }
    }
}

/** Months that have a log file, newest first ("2026-12", "2026-11", …). */
function activity_months(): array
{
    $out = [];
    foreach (glob(activity_dir() . '/*.jsonl') ?: [] as $f) {
        $m = basename($f, '.jsonl');
        if (preg_match('/^\d{4}-\d{2}$/', $m)) {
            $out[] = $m;
        }
    }
    rsort($out);
    return $out;
}

/** The events of these months, newest first. */
function activity_entries(array $months): array
{
    sort($months);
    $rows = [];
    foreach ($months as $m) {
        $fh = @fopen(activity_dir() . '/' . $m . '.jsonl', 'r');
        if (!$fh) {
            continue;
        }
        flock($fh, LOCK_SH);
        while (($line = fgets($fh)) !== false) {
            $x = json_decode($line, true);
            if (is_array($x) && isset($x['t'], $x['k']) && is_int($x['t']) && is_string($x['k'])) {
                $rows[] = $x;
            }
        }
        flock($fh, LOCK_UN);
        fclose($fh);
    }
    $rows = array_reverse($rows);
    usort($rows, fn ($a, $b) => $b['t'] <=> $a['t']); // stable: same-second events keep their order
    return $rows;
}

/** "Chrome on Windows", "Safari on iPhone", "n8n": enough to recognise a device, nothing more. */
function ua_short(string $ua): string
{
    if ($ua === '') {
        return 'Unknown browser';
    }
    $browser = match (true) {
        stripos($ua, 'n8n') !== false                                  => 'n8n',
        str_contains($ua, 'Edg/') || str_contains($ua, 'EdgA/') || str_contains($ua, 'EdgiOS/') => 'Edge',
        str_contains($ua, 'OPR/') || str_contains($ua, 'Opera')       => 'Opera',
        str_contains($ua, 'SamsungBrowser/')                           => 'Samsung Internet',
        str_contains($ua, 'Firefox/') || str_contains($ua, 'FxiOS/')  => 'Firefox',
        str_contains($ua, 'Chrome/') || str_contains($ua, 'CriOS/')   => 'Chrome',
        str_contains($ua, 'Safari/')                                   => 'Safari',
        stripos($ua, 'curl/') === 0                                    => 'curl',
        default                                                        => 'Other browser',
    };
    $os = match (true) {
        str_contains($ua, 'Windows')                                   => 'Windows',
        str_contains($ua, 'iPhone')                                    => 'iPhone',
        str_contains($ua, 'iPad')                                      => 'iPad',
        str_contains($ua, 'Android')                                   => 'Android',
        str_contains($ua, 'CrOS')                                      => 'ChromeOS',
        str_contains($ua, 'Macintosh') || str_contains($ua, 'Mac OS X') => 'macOS',
        str_contains($ua, 'Linux')                                     => 'Linux',
        default                                                        => '',
    };
    return $os !== '' ? $browser . ' on ' . $os : $browser;
}

/* ---------- reading the log ---------- */

/** [group, tone, icon] of an event. */
function log_kind(string $kind): array
{
    return LOG_KINDS[$kind] ?? ['', '', 'info'];
}

/** Who did it, as shown: the admin's name at that time, "n8n", or "Someone". */
function log_who(array $x): string
{
    $n = (string)($x['n'] ?? '');
    return $n !== '' ? $n : ((string)($x['u'] ?? '') !== '' ? (string)$x['u'] : 'Someone');
}

/** Key of the "Who" filter: a<id> for an admin, n8n, or x for nobody known. */
function log_who_key(array $x): string
{
    if ((int)($x['id'] ?? 0) > 0) {
        return 'a' . (int)$x['id'];
    }
    return ($x['u'] ?? '') === 'n8n' ? 'n8n' : 'x';
}

/**
 * The sentence of an event in pieces: [type, text] with type who (the person), t (plain text),
 * q (a post title) or at (a username). log_html() and log_text() put them together.
 */
function log_parts(array $x): array
{
    $d = is_array($x['d'] ?? null) ? $x['d'] : [];
    $t = fn (string $s): array => ['t', $s];
    $q = fn (): array => ['q', (string)($d['title'] ?? 'a post')];
    $at = fn (): array => ['at', (string)($d['user'] ?? '?')];
    $live = ($d['status'] ?? '') === 'published';
    // A failed sign-in names the account that was tried, not who typed it.
    $as = fn (string $what): array => [['t', 'Sign-in as '], ['who', log_who($x)], ['t', ' ' . $what]];

    $parts = match ((string)$x['k']) {
        'signin'                 => [$t('signed in')],
        'signin.backup'          => [$t('signed in with a backup code' . (isset($d['left']) ? ' (' . (int)$d['left'] . ' left)' : ''))],
        'signin.nocode'          => [$t('signed in with the password only (two-step login is not set up yet)')],
        'signin.wrong_password'  => $as('failed: wrong password'),
        'signin.unknown_user'    => [$t('Sign-in failed: a username that does not exist')],
        'signin.wrong_code'      => $as('failed: wrong code'),
        'signin.locked'          => $as('locked for 15 minutes after too many wrong ' . (($d['by'] ?? '') === 'code' ? 'codes' : 'passwords')),
        'signin.temp_expired'    => $as('failed: the temporary password has expired'),
        'signout'                => [$t('signed out')],
        'signout.idle'           => [$t(($d['why'] ?? '') === 'max'
                                        ? 'was signed out after 12 hours'
                                        : 'was signed out after 1 hour without activity' . (!empty($d['last']) ? ' (last active ' . date('j M, H:i', (int)$d['last']) . ')' : ''))],
        'post.create'            => [$t('created the draft '), $q()],
        'post.publish_new'       => [$t('published the new post '), $q()],
        'post.edit'              => [$t('edited '), $q(), $t($live ? ' (published)' : ' (draft)')],
        'post.publish'           => [$t('published '), $q()],
        'post.unpublish'         => [$t('moved '), $q(), $t(' back to draft')],
        'post.delete'            => log_deleted($d),
        'n8n.post'               => [$t($live ? 'published ' : 'added the draft '), $q()],
        'n8n.settings'           => [$t('changed the n8n settings: on, category ' . ($d['category'] ?? '?') . ', saved as ' . ($live ? 'published' : 'draft') . (!empty($d['new_key']) ? ', new key made' : ''))],
        'n8n.off'                => [$t('turned n8n off')],
        'n8n.key'                => [$t('made a new n8n key (the old one stopped working)')],
        'account.2fa_on'         => [$t('turned on two-step login')],
        'account.codes'          => [$t('made new backup codes')],
        'account.2fa_off'        => [$t('removed their phone from two-step login')],
        'account.password'       => [$t(!empty($d['first']) ? 'replaced the temporary password with their own' : 'changed their password')],
        'account.wrong_password' => [$t('typed a wrong current password on the Account page')],
        'account.wrong_code'     => [$t('typed a wrong code on the Account page')],
        'admin.first'            => [$t('created the first admin, '), $at()],
        'admin.create'           => [$t('added the admin '), $at(), $t(' with a temporary password')],
        'admin.edit'             => array_merge([$t('changed the admin '), $at()], log_changes($d)),
        'admin.password'         => [$t('reset the password of '), $at(), $t(' (signed out everywhere)')],
        'admin.2fa_reset'        => [$t('reset two-step login of '), $at(), $t(' (signed out everywhere)')],
        'admin.delete'           => [$t('deleted the admin '), $at()],
        'admin.wrong_code'       => [$t('typed a wrong code while changing admin users')],
        default                  => [$t((string)$x['k'])],
    };
    // The sentence starts with the person, unless it says otherwise (sign-in failures).
    if ($x['k'] === 'signin.unknown_user' || in_array('who', array_column($parts, 0), true)) {
        return $parts;
    }
    return array_merge([['who', log_who($x)], ['t', ' ']], $parts);
}

/** "deleted “A”" or "deleted 3 posts: “A”, “B” and “C”". */
function log_deleted(array $d): array
{
    $titles = array_values(array_filter((array)($d['titles'] ?? []), 'is_string'));
    $count = max((int)($d['count'] ?? 0), count($titles));
    if ($count <= 1) {
        return [['t', 'deleted '], ['q', $titles[0] ?? 'a post']];
    }
    $out = [['t', 'deleted ' . $count . ' posts: ']];
    foreach ($titles as $i => $title) {
        if ($i > 0) {
            $out[] = ['t', $i === count($titles) - 1 && $count === count($titles) ? ' and ' : ', '];
        }
        $out[] = ['q', $title];
    }
    if ($count > count($titles)) {
        $out[] = ['t', ' and ' . ($count - count($titles)) . ' more'];
    }
    return $out;
}

/** ": name “A” → “B”, username @a → @b" */
function log_changes(array $d): array
{
    $out = [];
    foreach ((array)($d['changes'] ?? []) as $field => $pair) {
        if (!is_array($pair) || count($pair) !== 2) {
            continue;
        }
        [$was, $now] = array_map('strval', $pair);
        $out[] = ['t', ($out ? ', ' : ': ') . match (true) {
            $field === 'username' => 'username @' . $was . ' → @' . $now,
            $was === ''           => 'name set to “' . $now . '”',
            $now === ''           => 'name “' . $was . '” removed',
            default               => 'name “' . $was . '” → “' . $now . '”',
        }];
    }
    return $out;
}

/** The sentence as HTML. A post title links to the post when the post still exists. */
function log_html(array $x, array $postIds = []): string
{
    $postId = is_array($x['d'] ?? null) ? (int)($x['d']['id'] ?? 0) : 0;
    $html = '';
    foreach (log_parts($x) as [$type, $text]) {
        $html .= match ($type) {
            'who'   => '<b>' . e($text) . '</b>',
            'q'     => $postId && isset($postIds[$postId]) && $x['k'] !== 'post.delete'
                ? '<a href="post.php?id=' . $postId . '"><q>' . e($text) . '</q></a>'
                : '<q>' . e($text) . '</q>',
            'at'    => '<span class="at">@' . e($text) . '</span>',
            default => e($text),
        };
    }
    return $html;
}

/** The sentence as plain text (CSV and search). */
function log_text(array $x): string
{
    $s = '';
    foreach (log_parts($x) as [$type, $text]) {
        $s .= match ($type) {
            'q'     => '“' . $text . '”',
            'at'    => '@' . $text,
            default => $text,
        };
    }
    return $s;
}

/** "Today", "Yesterday" or "Fri 4 Dec 2026". */
function log_day_label(string $ymd): string
{
    if ($ymd === date('Y-m-d')) {
        return 'Today';
    }
    if ($ymd === date('Y-m-d', strtotime('-1 day'))) {
        return 'Yesterday';
    }
    return date('D j M Y', (int)strtotime($ymd));
}
