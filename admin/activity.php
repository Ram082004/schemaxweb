<?php
/**
 * Activity log: who did what in the admin and when, newest first and grouped by day. Filter chips,
 * Who and Month boxes, search, numbered pages, and CSV export of what is shown (?export=csv).
 * The log itself is written by activity_log() (inc/activity.php).
 */
declare(strict_types=1);
require __DIR__ . '/inc/bootstrap.php';

$me = require_admin();

$get = fn (string $key): string => is_string($_GET[$key] ?? null) ? trim($_GET[$key]) : '';
$months = activity_months();
$g = array_key_exists($get('g'), LOG_GROUPS) ? $get('g') : '';
$m = in_array($get('m'), $months, true) ? $get('m') : '';
$who = preg_match('/^(a\d{1,9}|n8n|x)$/', $get('who')) ? $get('who') : '';
$q = mb_substr($get('q'), 0, 80);
$page = max(1, (int)$get('p'));
$filtered = $g !== '' || $m !== '' || $who !== '' || $q !== '';

$all = activity_entries($m !== '' ? [$m] : $months);

// The "Who" box: everyone in the log (deleted admins too), by their latest name.
$people = [];
foreach ($all as $x) {
    $key = log_who_key($x);
    $people[$key] ??= $key === 'x' ? 'Unknown (wrong username)' : log_who($x) . ($key[0] === 'a' && ($x['u'] ?? '') !== '' ? ' (@' . $x['u'] . ')' : '');
}
if ($who !== '' && !isset($people[$who])) {
    $a = $who[0] === 'a' ? admin_by_id((int)substr($who, 1)) : null;
    $people[$who] = $a ? (($a['name'] ?: $a['username']) . ' (@' . $a['username'] . ')') : ($who === 'n8n' ? 'n8n' : 'Unknown');
}

// Who and search first; the chips show how many of those are in each group.
$base = array_values(array_filter($all, function (array $x) use ($who, $q): bool {
    if ($who !== '' && log_who_key($x) !== $who) {
        return false;
    }
    if ($q !== '') {
        $hay = log_text($x) . ' ' . ($x['ip'] ?? '') . ' ' . ($x['ua'] ?? '') . ' @' . ($x['u'] ?? '');
        return mb_stripos($hay, $q) !== false;
    }
    return true;
}));
$counts = array_fill_keys(array_keys(LOG_GROUPS), 0);
foreach ($base as $x) {
    [$grp, $tone] = log_kind($x['k']);
    $counts['']++;
    if ($grp !== '') {
        $counts[$grp]++;
    }
    if ($tone === 'bad') {
        $counts['failed']++;
    }
}
$rows = $g === '' ? $base : array_values(array_filter($base, fn (array $x): bool =>
    $g === 'failed' ? log_kind($x['k'])[1] === 'bad' : log_kind($x['k'])[0] === $g));

/** Link to this page with some filters changed. */
$url = function (array $change) use ($g, $m, $who, $q, $page): string {
    $params = array_merge(['g' => $g, 'who' => $who, 'm' => $m, 'q' => $q, 'p' => $page], $change);
    $params = array_filter($params, fn ($v, $k) => $v !== '' && $v !== null && !($k === 'p' && (int)$v <= 1), ARRAY_FILTER_USE_BOTH);
    return 'activity.php' . ($params ? '?' . http_build_query($params) : '');
};

if ($get('export') === 'csv') {
    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename="schemax-admin-activity-' . date('Y-m-d') . '.csv"');
    $out = fopen('php://output', 'w');
    fwrite($out, "\xEF\xBB\xBF"); // so Excel reads the file as UTF-8
    // A cell that starts like a formula is kept as text in Excel and Sheets.
    $cell = fn ($v): string => preg_match('/^[=+\-@\t\r]/', (string)$v) ? "'" . $v : (string)$v;
    fputcsv($out, ['Date', 'Time', 'Who', 'Username', 'What happened', 'Type', 'Result', 'IP address', 'Browser'], ',', '"', '');
    foreach ($rows as $x) {
        [$grp, $tone] = log_kind($x['k']);
        fputcsv($out, array_map($cell, [
            date('Y-m-d', $x['t']), date('H:i:s', $x['t']), log_who($x), (string)($x['u'] ?? ''), log_text($x),
            LOG_GROUPS[$grp] ?? '', $tone === 'bad' ? 'Failed' : 'OK', (string)($x['ip'] ?? ''), (string)($x['ua'] ?? ''),
        ]), ',', '"', '');
    }
    fclose($out);
    exit;
}

$total = count($rows);
$pages = max(1, (int)ceil($total / LOG_PER_PAGE));
$page = min($page, $pages);
$shown = array_slice($rows, ($page - 1) * LOG_PER_PAGE, LOG_PER_PAGE);

// Post titles link to the post only while it still exists.
$ids = array_values(array_unique(array_filter(array_map(fn ($x) => is_array($x['d'] ?? null) ? (int)($x['d']['id'] ?? 0) : 0, $shown))));
$postIds = [];
if ($ids) {
    $st = db()->prepare('SELECT id FROM blog_posts WHERE id IN (' . implode(',', array_fill(0, count($ids), '?')) . ')');
    $st->execute($ids);
    $postIds = array_flip(array_map('intval', $st->fetchAll(PDO::FETCH_COLUMN)));
}

// Events per day (of everything that matches, not only this page).
$perDay = [];
foreach ($rows as $x) {
    $day = date('Y-m-d', $x['t']);
    $perDay[$day] = ($perDay[$day] ?? 0) + 1;
}
$days = [];
foreach ($shown as $x) {
    $days[date('Y-m-d', $x['t'])][] = $x;
}

page_start('Activity log', $me, 'activity');
$export = $total > 0
    ? '<a class="btn" href="' . e($url(['export' => 'csv', 'p' => ''])) . '">' . icon('download') . 'Export CSV</a>'
    : '<button class="btn" type="button" disabled>' . icon('download') . 'Export CSV</button>';
page_title('Settings', 'Activity log', 'Who did what in the admin, and when: sign-ins, posts, admin users and account security. Kept for 12 months.', $export);
?>
<section class="card log">
  <div class="lib-bar log-bar">
    <nav class="seg log-seg" aria-label="Show">
      <?php foreach (LOG_GROUPS as $key => $label): ?>
        <a href="<?= e($url(['g' => $key, 'p' => ''])) ?>"<?= $g === $key ? ' aria-current="page"' : '' ?><?= $key === 'failed' ? ' class="seg-bad"' : '' ?>><?= e($label) ?><span><?= short_number($counts[$key]) ?></span></a>
      <?php endforeach; ?>
    </nav>
    <form class="filters" method="get" action="activity.php" role="search">
      <?php if ($g !== ''): ?><input type="hidden" name="g" value="<?= e($g) ?>"><?php endif; ?>
      <label class="search"><?= icon('search') ?><span class="sr">Search the log</span>
        <input type="search" name="q" value="<?= e($q) ?>" maxlength="80" placeholder="Search: name, post, IP, browser…"></label>
      <select name="who" aria-label="Who" data-autosend>
        <option value="">Everyone</option>
        <?php foreach ($people as $key => $label): ?><option value="<?= e($key) ?>"<?= $who === $key ? ' selected' : '' ?>><?= e($label) ?></option><?php endforeach; ?>
      </select>
      <select name="m" aria-label="Month" data-autosend>
        <option value="">Last 12 months</option>
        <?php foreach ($months as $mm): ?><option value="<?= e($mm) ?>"<?= $m === $mm ? ' selected' : '' ?>><?= e(date('F Y', (int)strtotime($mm . '-01'))) ?></option><?php endforeach; ?>
      </select>
      <?php if ($filtered): ?><a class="btn small cancel" href="activity.php"><?= icon('x') ?>Clear</a><?php endif; ?>
    </form>
  </div>

  <?php if (!$shown): ?>
    <div class="empty">
      <span class="empty-ico"><?= icon('activity') ?></span>
      <?php if (!$all && !$months): ?>
        <b>Nothing logged yet</b>
        <p>From now on, sign-ins, post changes and admin changes appear here.</p>
      <?php else: ?>
        <b>Nothing matches</b>
        <p>No events for these filters. Try another group, person or month.</p>
        <a class="btn small" href="activity.php">Show everything</a>
      <?php endif; ?>
    </div>
  <?php else: ?>
    <div class="tl">
      <?php foreach ($days as $day => $items): ?>
        <section class="tl-day" aria-label="<?= e(log_day_label($day)) ?>">
          <h2 class="tl-day-head"><span><?= e(log_day_label($day)) ?></span>
            <?php if (log_day_label($day) !== date('D j M Y', (int)strtotime($day))): ?><small><?= e(date('D j M Y', (int)strtotime($day))) ?></small><?php endif; ?>
            <span class="tl-n"><?= $perDay[$day] ?> event<?= $perDay[$day] === 1 ? '' : 's' ?></span></h2>
          <ol class="tl-items">
            <?php foreach ($items as $x): [$grp, $tone, $ico] = log_kind($x['k']); ?>
              <li class="tl-item<?= $tone !== '' ? ' ' . $tone : '' ?>">
                <time class="tl-time" datetime="<?= e(date('c', $x['t'])) ?>"><?= e(date('H:i', $x['t'])) ?></time>
                <span class="tl-dot" aria-hidden="true"><?= icon($ico) ?></span>
                <div class="tl-body">
                  <p class="tl-text"><?= log_html($x, $postIds) ?></p>
                  <p class="tl-meta">
                    <?php if ($tone === 'bad'): ?><span class="tl-flag">Failed</span><?php endif; ?>
                    <span title="IP address"><?= icon('pin') ?><?= e((string)($x['ip'] ?? '')) ?></span>
                    <span title="Browser"><?= icon('monitor') ?><?= e((string)($x['ua'] ?? '')) ?></span>
                    <?php if ($grp !== ''): ?><span class="tl-group"><?= e(LOG_GROUPS[$grp]) ?></span><?php endif; ?>
                  </p>
                </div>
              </li>
            <?php endforeach; ?>
          </ol>
        </section>
      <?php endforeach; ?>
    </div>

    <div class="pager">
      <p class="pager-info">Showing <b><?= ($page - 1) * LOG_PER_PAGE + 1 ?>–<?= ($page - 1) * LOG_PER_PAGE + count($shown) ?></b> of <b><?= number_format($total) ?></b> event<?= $total === 1 ? '' : 's' ?></p>
      <?php if ($pages > 1): ?>
      <nav class="pages" aria-label="Pages">
        <?php if ($page > 1): ?><a class="pg pg-step" href="<?= e($url(['p' => $page - 1])) ?>" rel="prev"><span aria-hidden="true">‹</span><span class="pg-word">Newer</span></a><?php else: ?><span class="pg pg-step is-off" aria-hidden="true"><span>‹</span><span class="pg-word">Newer</span></span><?php endif; ?>
        <?php foreach (page_numbers($page, $pages) as $n): ?>
          <?php if ($n === 0): ?><span class="pg-gap" aria-hidden="true">…</span>
          <?php elseif ($n === $page): ?><span class="pg" aria-current="page"><?= $n ?></span>
          <?php else: ?><a class="pg" href="<?= e($url(['p' => $n])) ?>" aria-label="Page <?= $n ?>"><?= $n ?></a><?php endif; ?>
        <?php endforeach; ?>
        <?php if ($page < $pages): ?><a class="pg pg-step" href="<?= e($url(['p' => $page + 1])) ?>" rel="next"><span class="pg-word">Older</span><span aria-hidden="true">›</span></a><?php else: ?><span class="pg pg-step is-off" aria-hidden="true"><span class="pg-word">Older</span><span>›</span></span><?php endif; ?>
      </nav>
      <?php endif; ?>
    </div>
  <?php endif; ?>
</section>
<p class="small muted log-note"><?= icon('lock') ?>Passwords, codes and keys are never written to the log. It is kept in files next to config.php, outside the website, for 12 months.</p>
<?php
page_end();
