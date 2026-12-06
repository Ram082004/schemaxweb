<?php
/** Dashboard: the admin's home page. Published and draft counts, recent posts, drafts, posts to finish, categories. */
declare(strict_types=1);
require __DIR__ . '/inc/bootstrap.php';
require __DIR__ . '/inc/posts.php';

$admin = require_admin();

// Old links to the posts list (index.php?show=…) open the list.
$listParams = array_intersect_key($_GET, array_flip(['q', 'show', 'lang', 'category', 'page']));
if ($listParams) {
    redirect('posts.php?' . http_build_query($listParams));
}

/* ---------- numbers ---------- */

$t = array_map('intval', db()->query("SELECT COUNT(*) AS total,
    COALESCE(SUM(" . LIVE_SQL . "), 0) AS live,
    COALESCE(SUM(status = 'draft'), 0) AS draft,
    COALESCE(SUM(language = 'hi'), 0) AS hindi
    FROM blog_posts")->fetch());

$cats = array_fill_keys(CATEGORIES, ['all' => 0, 'live' => 0]);
foreach (db()->query('SELECT category, COUNT(*) AS n, COALESCE(SUM(' . LIVE_SQL . '), 0) AS live FROM blog_posts GROUP BY category') as $r) {
    if (isset($cats[$r['category']])) {
        $cats[$r['category']] = ['all' => (int)$r['n'], 'live' => (int)$r['live']];
    }
}
uasort($cats, fn ($a, $b) => $b['all'] <=> $a['all']); // largest first; ties keep the usual order

$recent = db()->query('SELECT id, title, slug, language, status, published_at, created_at, updated_at, cover_path
    FROM blog_posts ORDER BY updated_at DESC, id DESC LIMIT 6')->fetchAll();

$drafts = db()->query("SELECT id, title, slug, language, status, published_at, created_at, updated_at, cover_path
    FROM blog_posts WHERE status = 'draft' ORDER BY updated_at DESC, id DESC LIMIT 5")->fetchAll();

// Published posts that are missing something the website uses.
$todo = [];
$rows = db()->query("SELECT p.id, p.title, p.status, p.published_at, p.created_at,
    (p.cover_path IS NULL OR p.cover_path = '') AS no_cover,
    (p.summary IS NULL OR p.summary = '') AS no_summary,
    (p.seo_description IS NULL OR p.seo_description = '') AS no_seo,
    (p.translation_slug IS NOT NULL AND p.translation_slug <> '' AND t.id IS NULL) AS bad_link
    FROM blog_posts p LEFT JOIN blog_posts t ON t.slug = p.translation_slug
    WHERE p.status = 'published'
    ORDER BY COALESCE(p.published_at, p.created_at) DESC, p.id DESC")->fetchAll();
foreach ($rows as $r) {
    $missing = array_keys(array_filter([
        'No cover picture'      => $r['no_cover'],
        'No summary'            => $r['no_summary'],
        'No SEO description'    => $r['no_seo'],
        'Other-language post not found' => $r['bad_link'],
    ], fn ($v) => (int)$v === 1));
    if ($missing) {
        $todo[] = $r + ['missing' => $missing];
    }
}
$todoCount = count($todo);
$todo = array_slice($todo, 0, 6);

// Puts back uploads/.htaccess if it was deleted (nothing in uploads/ may run as a script).
if (is_dir(SITE_ROOT . '/uploads')) {
    uploads_protect();
}

/* ---------- page ---------- */

$hour = (int)date('G');
$hello = $hour < 12 ? 'Good morning' : ($hour < 17 ? 'Good afternoon' : 'Good evening');
$catMax = max(1, $t['total']);

/** One post in a short list: picture, title, state and time. */
function post_row(array $p, string $when): void
{
    $state = post_state($p);
    ?>
    <li><a class="post-row" href="post.php?id=<?= (int)$p['id'] ?>">
      <?php if (!empty($p['cover_path'])): ?><img src="<?= e(picture_url($p['cover_path'])) ?>" alt="" class="thumb" loading="lazy"><?php else: ?><span class="thumb none" aria-hidden="true"><?= icon('image') ?></span><?php endif; ?>
      <span class="grow">
        <span class="t"><?= e($p['title']) ?></span>
        <span class="sub"><span class="pill <?= $state ?>"><?= icon($state === 'live' ? 'check-circle' : 'clock') ?><?= STATE_LABELS[$state] ?></span><?php if (($p['language'] ?? '') === 'hi'): ?><span class="tag">हिंदी</span><?php endif; ?> <?= e($when) ?></span>
      </span>
    </a></li>
    <?php
}

page_start('Dashboard', $admin, 'dashboard');
page_title(date('l, j F Y'), $hello . ', ' . ($admin['name'] ?: $admin['username']), 'Here is how the blog is doing.');
?>

<section class="stats" aria-label="Posts at a glance">
  <a class="stat hero" href="posts.php?show=live">
    <span class="stat-label"><span class="h-ico"><?= icon('check-circle') ?></span>Published</span>
    <span class="stat-value"><?= short_number($t['live']) ?></span>
    <span class="stat-sub">On the website after the next build</span>
  </a>
  <a class="stat" href="posts.php?show=draft">
    <span class="stat-label"><span class="h-ico warn"><?= icon('clock') ?></span>Drafts</span>
    <span class="stat-value"><?= short_number($t['draft']) ?></span>
    <span class="stat-sub">Not published yet</span>
  </a>
</section>

<div class="dash-grid">
  <div class="dash-col">
    <section class="card">
      <div class="card-head"><h2><span class="h-ico"><?= icon('edit') ?></span>Recently edited</h2><?php if ($recent): ?><a class="small" href="posts.php">All blog posts →</a><?php endif; ?></div>
      <?php if ($recent): ?>
        <ul class="post-list">
          <?php foreach ($recent as $p) { post_row($p, 'Edited ' . time_ago($p['updated_at'])); } ?>
        </ul>
      <?php else: ?>
        <p class="muted small" style="margin:0">No posts yet.</p>
      <?php endif; ?>
    </section>

  <?php if ($t['total'] > 0): ?>
    <section class="card">
      <div class="card-head"><h2><span class="h-ico warn"><?= icon('alert') ?></span>Needs attention</h2><?php if ($todoCount): ?><span class="count warn"><?= $todoCount ?></span><?php endif; ?></div>
      <?php if ($todo): ?>
        <p class="small muted">Published posts that miss something the blog uses for Google and sharing.</p>
        <ul class="post-list">
          <?php foreach ($todo as $p): ?>
            <li><a class="post-row" href="post.php?id=<?= (int)$p['id'] ?>">
              <span class="grow">
                <span class="t"><?= e($p['title']) ?></span>
                <span class="sub"><?php foreach ($p['missing'] as $m): ?><span class="issue"><?= e($m) ?></span><?php endforeach; ?></span>
              </span>
              <span class="btn small">Fix</span>
            </a></li>
          <?php endforeach; ?>
        </ul>
        <?php if ($todoCount > count($todo)): ?><p class="small muted">And <?= $todoCount - count($todo) ?> more.</p><?php endif; ?>
      <?php else: ?>
        <p class="all-good"><span class="check-icon" aria-hidden="true">✓</span> <?= $t['live'] ? 'Every published post has a cover picture, a summary and an SEO description.' : 'Nothing to fix. Posts appear here when they are published without a cover picture, summary or SEO description.' ?></p>
      <?php endif; ?>
    </section>
  <?php endif; ?>
  </div>

  <div class="dash-col">
    <section class="card">
      <div class="card-head"><h2><span class="h-ico warn"><?= icon('clock') ?></span>Drafts to finish</h2><?php if ($t['draft'] > count($drafts)): ?><a class="small" href="posts.php?show=draft">All <?= $t['draft'] ?> →</a><?php endif; ?></div>
      <?php if ($drafts): ?>
        <ul class="post-list">
          <?php foreach ($drafts as $p) { post_row($p, 'Saved ' . time_ago($p['updated_at'])); } ?>
        </ul>
      <?php else: ?>
        <p class="muted small" style="margin:0">No drafts waiting.</p>
      <?php endif; ?>
    </section>

  <?php if ($t['total'] > 0): ?>
    <section class="card">
      <div class="card-head"><h2><span class="h-ico"><?= icon('grid') ?></span>Posts by category</h2></div>
      <ul class="meters">
        <?php foreach ($cats as $name => $c): $pct = $c['all'] ? max(2, round($c['all'] / $catMax * 100, 1)) : 0; ?>
          <li title="<?= e($name . ': ' . $c['all'] . ' of ' . $t['total'] . ' posts, ' . $c['live'] . ' published') ?>">
            <a href="posts.php?category=<?= e(rawurlencode($name)) ?>"><?= e($name) ?></a>
            <span class="m-track" aria-hidden="true"><?php if ($pct): ?><span class="m-fill" style="width: <?= $pct ?>%"></span><?php endif; ?></span>
            <span class="m-val"><?= $c['all'] ?><span class="sr"> posts, <?= $c['live'] ?> published</span></span>
          </li>
        <?php endforeach; ?>
      </ul>
      <p class="small muted" style="margin:0">English <?= $t['total'] - $t['hindi'] ?> · Hindi <?= $t['hindi'] ?></p>
    </section>
  <?php endif; ?>
  </div>
</div>
<?php
page_end();
