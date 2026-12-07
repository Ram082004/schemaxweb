<?php
/** Page frames shared by every admin screen, and small display helpers. */
declare(strict_types=1);

/** URL of a file in admin/assets/, with its change time so browsers fetch the new copy after an update. */
function asset(string $file): string
{
    return ADMIN_URL . 'assets/' . $file . '?v=' . @filemtime(__DIR__ . '/../assets/' . $file);
}

function page_head(string $title, string $bodyClass = '', array $scripts = []): void
{
    ?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="csrf-token" content="<?= e(csrf_token()) ?>">
<meta name="admin-url" content="<?= e(ADMIN_URL) ?>">
<meta name="theme-color" content="#042f2e">
<title><?= e($title) ?> · <?= e(ADMIN_NAME) ?></title>
<link rel="icon" href="<?= e(asset('favicon.png')) ?>" type="image/png" sizes="64x64">
<link rel="apple-touch-icon" href="<?= e(asset('favicon.png')) ?>">
<link rel="stylesheet" href="<?= e(asset('admin.css')) ?>">
<script src="<?= e(asset('admin.js')) ?>" defer></script>
<?php foreach ($scripts as $js): ?><script src="<?= e(asset($js)) ?>" defer></script>
<?php endforeach; ?>
</head>
<body<?= $bodyClass !== '' ? ' class="' . e($bodyClass) . '"' : '' ?>>
<?php
}

/** Name of the admin, shown in the menu, on the sign-in pages and in every page title. */
const ADMIN_NAME = 'Schemax Schematics Admin';

/** The messages saved with flash() (after a redirect), each shown in a popup. */
function flash_messages(): void
{
    foreach (take_flash() as [$type, $msg]) {
        notice($type, $msg);
    }
}

/**
 * A message in a popup (admin.js opens it as a modal dialog; without JavaScript it shows in the page).
 * $type: ok (done), warn (please note) or error (failed). $html is already escaped by the caller.
 */
function notice(string $type, string $message, string $html = ''): void
{
    $type = in_array($type, ['ok', 'warn', 'error'], true) ? $type : 'ok';
    [$title, $ico] = [
        'ok'    => ['Done', 'check-circle'],
        'warn'  => ['Please note', 'info'],
        'error' => ['Something went wrong', 'alert'],
    ][$type];
    $id = 'notice-' . bin2hex(random_bytes(4));
    ?>
<dialog class="notice <?= $type ?>" data-notice open aria-labelledby="<?= $id ?>" role="<?= $type === 'error' ? 'alertdialog' : 'dialog' ?>">
  <div class="notice-ico" aria-hidden="true"><?= icon($ico) ?></div>
  <h2 id="<?= $id ?>"><?= e($title) ?></h2>
  <?php if ($message !== ''): ?><p><?= e($message) ?></p><?php endif; ?>
  <?= $html ?>
  <form method="dialog" class="notice-foot"><button class="btn <?= $type === 'error' ? 'danger' : 'primary' ?>" value="ok" autofocus>OK</button></form>
</dialog>
<?php
}

/** Small line icons for the menu (drawn inline: no extra files, nothing for the CSP to block). */
function icon(string $name): string
{
    $paths = [
        'dashboard' => '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
        'posts'     => '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
        'new'       => '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/>',
        'account'   => '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
        'external'  => '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
        'plus'      => '<path d="M12 5v14M5 12h14"/>',
        'search'    => '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
        'eye'       => '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
        'edit'      => '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/>',
        'trash'     => '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6"/>',
        'check'     => '<path d="M20 6 9 17l-5-5"/>',
        'check-circle' => '<circle cx="12" cy="12" r="9"/><path d="m8.5 12.5 2.5 2.5 5-5.5"/>',
        'clock'     => '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
        'logout'    => '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
        'shield'    => '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
        'key'       => '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>',
        'phone'     => '<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/>',
        'image'     => '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>',
        'link'      => '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
        'upload'    => '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
        'x'         => '<path d="M18 6 6 18M6 6l12 12"/>',
        'globe'     => '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
        'search-doc' => '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h4"/><path d="M14 3v5h5v3"/><circle cx="16.5" cy="16.5" r="3"/><path d="m21 21-2.4-2.4"/>',
        'alert'     => '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
        'chart'     => '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
        'heart'     => '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z"/>',
        'grid'      => '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
        'info'      => '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',
        'copy'      => '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
        'download'  => '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
        'user'      => '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
        'lock'      => '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
        'arrow'     => '<path d="M5 12h14M13 6l6 6-6 6"/>',
        'flow'      => '<rect x="3" y="4" width="6" height="6" rx="1.5"/><rect x="15" y="14" width="6" height="6" rx="1.5"/><path d="M9 7h4a2 2 0 0 1 2 2v5"/><circle cx="18" cy="7" r="2"/><path d="M6 10v5a2 2 0 0 0 2 2h7"/>',
        'chevron'   => '<path d="m6 9 6 6 6-6"/>',
        'refresh'   => '<path d="M21 12a9 9 0 1 1-2.64-6.36L21 8"/><path d="M21 3v5h-5"/>',
        'chip'      => '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/>',
        'admins'    => '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M15.5 4.6a3.5 3.5 0 0 1 0 6.8M18 14.2a6.5 6.5 0 0 1 3.5 5.8"/>',
        'activity'  => '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
        'login'     => '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3"/>',
        'user-plus' => '<circle cx="10" cy="8" r="4"/><path d="M2.5 21a7.5 7.5 0 0 1 12.2-5.8M19 14v6M16 17h6"/>',
        'monitor'   => '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
        'pin'       => '<path d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    ];
    return '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'
        . ($paths[$name] ?? '') . '</svg>';
}

/**
 * Frame of the admin pages. Signed in: the menu is a sidebar on the left (a bar on top on small screens).
 * Without an admin (error pages): only the brand bar.
 */
function page_start(string $title, ?array $admin = null, string $active = '', array $scripts = []): void
{
    page_head($title, $admin ? 'admin-app' : '', $scripts);
    $brand = '<a class="brand" href="' . e(ADMIN_URL) . '"><img src="' . e(asset('logo-light.webp')) . '" width="30" height="30" alt="">'
        . '<span class="brand-name">Schemax<small>Schematics <b>Admin</b></small></span></a>';
    if (!$admin) {
        echo "<header class=\"top\">\n  $brand\n</header>\n<main class=\"main\">\n";
        flash_messages();
        return;
    }
    define('ADMIN_LAYOUT', true);
    $link = function (string $file, string $key, string $label) use ($active): string {
        return '<a href="' . e(ADMIN_URL . $file) . '"' . ($active === $key ? ' aria-current="page"' : '') . '>' . icon($key) . '<span>' . e($label) . '</span></a>';
    };
    $name = $admin['name'] ?: $admin['username'];
    ?>
<div class="layout">
<header class="top">
  <?= $brand ?>
  <nav class="nav" aria-label="Admin">
    <span class="nav-label">Menu</span>
    <?= $link('index.php', 'dashboard', 'Dashboard') ?>
    <?= $link('posts.php', 'posts', 'Blog posts') ?>
    <?= $link('admins.php', 'admins', 'Admin users') ?>
    <?= $link('activity.php', 'activity', 'Activity log') ?>
    <?= $link('account.php', 'account', 'Account') ?>
    <a class="nav-out" href="<?= e(SITE_URL) ?>blog/" target="_blank" rel="noopener"><?= icon('external') ?><span>View blog</span><span class="sr"> (opens in a new tab)</span></a>
  </nav>
  <form class="who" method="post" action="<?= e(ADMIN_URL) ?>logout.php">
    <?= csrf_field() ?>
    <span class="avatar" aria-hidden="true"><?= e(mb_strtoupper(mb_substr($name, 0, 1))) ?></span>
    <span class="who-name"><?= e($name) ?><small><?= (int)$admin['totp_enabled'] ? 'Two-step login on' : 'Admin' ?></small></span>
    <button type="submit" class="icon-btn who-out" title="Sign out" aria-label="Sign out"><?= icon('logout') ?></button>
  </form>
</header>
<main class="main">
<?php
    flash_messages();
}

function page_end(): void
{
    echo "\n</main>\n" . (defined('ADMIN_LAYOUT') ? "</div>\n" : '') . "</body>\n</html>\n";
}

/**
 * The title block at the top of a page: small label, title, one line under it, and buttons on the right.
 * $actions is HTML (already escaped by the caller).
 */
function page_title(string $eyebrow, string $title, string $lead = '', string $actions = ''): void
{
    ?>
<div class="page-head">
  <div class="page-title">
    <?php if ($eyebrow !== ''): ?><p class="eyebrow"><?= e($eyebrow) ?></p><?php endif; ?>
    <h1><?= e($title) ?></h1>
    <?php if ($lead !== ''): ?><p class="lead"><?= e($lead) ?></p><?php endif; ?>
  </div>
  <?php if ($actions !== ''): ?><div class="row page-actions"><?= $actions ?></div><?php endif; ?>
</div>
<?php
}

/**
 * Frame of the sign-in pages (login, code, first admin): a dark brand panel with a drawn circuit board on the
 * left, the form card on the right (on phones the panel shrinks to a bar on top).
 */
function auth_start(string $title): void
{
    page_head($title, 'auth-page');
    ?>
<div class="auth-shell">
  <aside class="auth-brand">
    <a class="auth-logo" href="<?= e(SITE_URL) ?>"><img src="<?= e(asset('logo-light.webp')) ?>" width="44" height="44" alt="">
      <span>Schemax<small>Schematics <b>Admin</b></small></span></a>
    <svg class="auth-board" viewBox="0 0 420 300" fill="none" aria-hidden="true" focusable="false">
      <g class="trace" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M10 60h90l30 30h80"/><path d="M10 150h60l24-24h56"/><path d="M410 70h-70l-30 30h-40"/>
        <path d="M410 200h-90l-20-20h-40"/><path d="M150 290v-50l20-20v-40"/><path d="M270 290v-40l-20-20v-30"/>
        <path d="M200 10v50l10 10v30"/><path d="M10 240h80l30-30h30"/>
      </g>
      <g class="trace live" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
        <path d="M10 60h90l30 30h80"/><path d="M410 200h-90l-20-20h-40"/><path d="M150 290v-50l20-20v-40"/>
      </g>
      <rect class="ic" x="150" y="100" width="120" height="80" rx="10"/>
      <g class="pins" stroke-width="2">
        <path d="M170 100v-8M190 100v-8M210 100v-8M230 100v-8M250 100v-8M170 180v8M190 180v8M210 180v8M230 180v8M250 180v8"/>
      </g>
      <text x="210" y="135" text-anchor="middle">SCHEMAX</text>
      <text class="sub" x="210" y="154" text-anchor="middle">U1 · PMIC</text>
      <g class="pads"><circle cx="100" cy="60" r="4"/><circle cx="340" cy="70" r="4"/><circle cx="94" cy="126" r="4"/><circle cx="300" cy="180" r="4"/><circle cx="90" cy="240" r="4"/><circle cx="250" cy="230" r="4"/></g>
    </svg>
    <div class="auth-pitch">
      <p class="auth-kicker">Control room</p>
      <h2>Everything behind schemaxsolutions.com, in one place.</h2>
    </div>
  </aside>
  <main class="auth-main">
    <div class="auth-card">
<?php
    flash_messages();
}

function auth_end(): void
{
    ?>
    </div>
    <p class="auth-back"><a href="<?= e(SITE_URL) ?>">← Back to the website</a></p>
  </main>
</div>
</body>
</html>
<?php
}

/** Shows the errors of a form, if any. */
function form_errors(array $errors): void
{
    if (!$errors) {
        return;
    }
    $list = '<ul class="notice-list">';
    foreach ($errors as $msg) {
        $list .= '<li>' . e($msg) . '</li>';
    }
    notice('error', count($errors) === 1 ? 'Please fix this and try again:' : 'Please fix these and try again:', $list . '</ul>');
}

/** "5 min ago", "in 3 days", "yesterday"; older dates as "6 Dec 2026". */
function time_ago(?string $when): string
{
    if (!$when || ($t = strtotime($when)) === false) {
        return '';
    }
    $diff = time() - $t;
    $abs = abs($diff);
    $fmt = fn (int $n, string $unit) => $diff >= 0 ? "$n $unit ago" : "in $n $unit";
    if ($abs < 60) {
        return $diff >= 0 ? 'just now' : 'in a minute';
    }
    if ($abs < 3600) {
        return $fmt(intdiv($abs, 60), 'min');
    }
    if ($abs < 86400) {
        $h = intdiv($abs, 3600);
        return $fmt($h, $h === 1 ? 'hour' : 'hours');
    }
    $days = (int)round($abs / 86400);
    if ($days === 1) {
        return $diff >= 0 ? 'yesterday' : 'tomorrow';
    }
    if ($days < 30) {
        return $fmt($days, 'days');
    }
    return date('j M Y', $t);
}

/** Page numbers to show: the first, the last, and two around the current one; 0 is a "…" gap. */
function page_numbers(int $page, int $pages): array
{
    $keep = array_unique(array_filter([1, $page - 2, $page - 1, $page, $page + 1, $page + 2, $pages], fn ($n) => $n >= 1 && $n <= $pages));
    sort($keep);
    $out = [];
    foreach ($keep as $i => $n) {
        if ($i > 0 && $n - $keep[$i - 1] === 2) {
            $out[] = $n - 1;      // a gap of one page: show that page instead of "…"
        } elseif ($i > 0 && $n - $keep[$i - 1] > 2) {
            $out[] = 0;
        }
        $out[] = $n;
    }
    return $out;
}

/** 1,284 / 12.9K / 3.4M */
function short_number(int $n): string
{
    if ($n < 10000) {
        return number_format($n);
    }
    if ($n < 1000000) {
        return rtrim(rtrim(number_format($n / 1000, 1), '0'), '.') . 'K';
    }
    return rtrim(rtrim(number_format($n / 1000000, 1), '0'), '.') . 'M';
}
