<?php
/** Blog posts: the library of every post, with search, filters, paging, delete for ticked posts and the n8n box. */
declare(strict_types=1);
require __DIR__ . '/inc/bootstrap.php';
require __DIR__ . '/inc/posts.php';
require __DIR__ . '/inc/n8n.php';

$admin = require_admin();

const PER_PAGE = 15;                  // rows per page unless the "Rows" box says otherwise
const PER_PAGE_CHOICES = [10, 15, 25, 50];

$q = trim((string)($_GET['q'] ?? ''));
$show = (string)($_GET['show'] ?? 'all');
$lang = (string)($_GET['lang'] ?? '');
$cat = (string)($_GET['category'] ?? '');
$per = in_array((int)($_GET['per'] ?? 0), PER_PAGE_CHOICES, true) ? (int)$_GET['per'] : PER_PAGE;
$page = max(1, (int)($_GET['page'] ?? 1));

$where = [];
$args = [];
if ($q !== '') {
    $like = '%' . addcslashes(mb_substr($q, 0, 100), '%_\\') . '%';
    $byId = ctype_digit($q) ? ' OR id = ?' : ''; // "12" also finds post #12
    $where[] = "(title LIKE ? OR subtitle LIKE ? OR slug LIKE ? OR tags LIKE ?$byId)";
    array_push($args, $like, $like, $like, $like);
    if ($byId) {
        $args[] = (int)$q;
    }
}
if (array_key_exists($lang, LANGUAGES)) {
    $where[] = 'language = ?';
    $args[] = $lang;
}
if (in_array($cat, CATEGORIES, true)) {
    $where[] = 'category = ?';
    $args[] = $cat;
}
$filtersSql = $where ? implode(' AND ', $where) : '1=1';

// Counts for the tabs, with the search and filters applied.
$st = db()->prepare("SELECT COUNT(*) AS all_posts,
    COALESCE(SUM(" . LIVE_SQL . "), 0) AS live,
    COALESCE(SUM(status = 'draft'), 0) AS draft
    FROM blog_posts WHERE $filtersSql");
$st->execute($args);
$counts = array_map('intval', $st->fetch());

$stateSql = ['live' => LIVE_SQL, 'draft' => "status = 'draft'"];
if (!isset($stateSql[$show])) {
    $show = 'all';
}
$listSql = $filtersSql . ($show !== 'all' ? ' AND ' . $stateSql[$show] : '');
$total = $show === 'all' ? $counts['all_posts'] : $counts[$show];
$pages = max(1, (int)ceil($total / $per));
$page = min($page, $pages);

$st = db()->prepare("SELECT id, title, subtitle, summary, SUBSTRING(body, 1, 1500) AS body_start, slug, language, category, status,
    is_pillar, published_at, created_at, updated_at, view_count, like_count, cover_path, cover_alt
    FROM blog_posts WHERE $listSql
    ORDER BY updated_at DESC, id DESC
    LIMIT " . $per . ' OFFSET ' . (($page - 1) * $per));
$st->execute($args);
$posts = $st->fetchAll();

/** Link to this list with some filters changed. */
function list_url(array $change): string
{
    $params = array_merge(array_intersect_key($_GET, array_flip(['q', 'show', 'lang', 'category', 'per', 'page'])), $change);
    $params = array_filter($params, fn ($v, $k) => $v !== '' && $v !== null && $v !== 'all'
        && !($k === 'page' && (int)$v <= 1) && !($k === 'per' && (int)$v === PER_PAGE), ARRAY_FILTER_USE_BOTH);
    return 'posts.php' . ($params ? '?' . http_build_query($params) : '');
}

/** Two lines of text for the "Content preview" column. */
function excerpt(array $p): string
{
    $text = trim((string)$p['summary']) !== '' ? (string)$p['summary'] : html_text((string)$p['body_start']);
    return mb_strlen($text) > 150 ? rtrim(mb_substr($text, 0, 150)) . '…' : $text;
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

$filtered = $q !== '' || $lang !== '' || $cat !== '';

$from = $total ? ($page - 1) * $per + 1 : 0;
$to = min($total, $page * $per);

$n8n = n8n_settings();
$n8nKey = $_SESSION['n8n_key'] ?? null; // a key made just now: shown this once
unset($_SESSION['n8n_key']);

page_start('Blog posts', $admin, 'posts');
page_title('Content', 'Blog posts', 'Every post of the blog. Tick posts to delete several at once.', n8n_box($n8n) . '<a class="btn primary" href="post.php">' . icon('plus') . 'Add post</a>');
if (is_string($n8nKey)) {
    notice('ok', 'Your new n8n key. Copy it now: it is shown only this once. Any older key no longer works.',
        '<div class="key-show"><code data-key>' . e($n8nKey) . '</code><button type="button" class="btn small" data-copy-text="' . e($n8nKey) . '">' . icon('copy') . 'Copy</button></div>'
        . '<p class="small muted">In n8n, send it in the <b>' . N8N_HEADER . '</b> header of the HTTP Request node.</p>');
}
?>
<section class="card library">
  <div class="lib-bar">
    <nav class="seg" aria-label="Show">
      <?php foreach (['all' => 'All posts', 'live' => 'Published', 'draft' => 'Drafts'] as $key => $label): ?>
        <a href="<?= e(list_url(['show' => $key, 'page' => null])) ?>"<?= $show === $key ? ' aria-current="page"' : '' ?>><?= e($label) ?> <span><?= $counts[$key === 'all' ? 'all_posts' : $key] ?></span></a>
      <?php endforeach; ?>
    </nav>
    <form class="filters" method="get" action="posts.php" role="search">
      <?php if ($show !== 'all'): ?><input type="hidden" name="show" value="<?= e($show) ?>"><?php endif; ?>
      <?php if ($per !== PER_PAGE): ?><input type="hidden" name="per" value="<?= $per ?>"><?php endif; ?>
      <label class="search"><?= icon('search') ?><span class="sr">Search posts</span><input type="search" name="q" value="<?= e($q) ?>" placeholder="Search title, slug or ID…"></label>
      <select name="lang" aria-label="Language" data-autosend>
        <option value="">All languages</option>
        <?php foreach (LANGUAGES as $k => $v): ?><option value="<?= e($k) ?>"<?= $lang === $k ? ' selected' : '' ?>><?= e($v) ?></option><?php endforeach; ?>
      </select>
      <select name="category" aria-label="Category" data-autosend>
        <option value="">All categories</option>
        <?php foreach (CATEGORIES as $c): ?><option value="<?= e($c) ?>"<?= $cat === $c ? ' selected' : '' ?>><?= e($c) ?></option><?php endforeach; ?>
      </select>
      <button class="btn dark" type="submit"><?= icon('search') ?>Search</button>
      <?php if ($filtered): ?><a class="btn ghost" href="<?= e(list_url(['q' => null, 'lang' => null, 'category' => null, 'page' => null])) ?>"><?= icon('x') ?>Clear</a><?php endif; ?>
    </form>
  </div>

<?php if (!$posts): ?>
  <div class="empty">
    <span class="empty-ico"><?= icon($filtered ? 'search' : 'posts') ?></span>
    <b><?= $counts['all_posts'] === 0 && !$filtered ? 'No posts yet' : 'No posts found here' ?></b>
    <p><?= $counts['all_posts'] === 0 && !$filtered ? 'Write the first post of the blog.' : 'Change the search or the filters, or write a new post.' ?></p>
    <a class="btn primary" href="post.php"><?= icon('plus') ?>Add post</a>
  </div>
<?php else: ?>
  <form method="post" action="delete.php" data-bulk>
    <?= csrf_field() ?>
    <input type="hidden" name="back" value="<?= e(list_url([])) ?>">
    <div class="bulk" data-bulk-bar hidden>
      <span class="bulk-n"><b data-bulk-count>0</b> posts selected</span>
      <span class="row">
        <button type="button" class="btn small" data-bulk-clear>Deselect all</button>
        <button type="submit" class="btn small danger" data-bulk-delete><?= icon('trash') ?>Delete selected</button>
      </span>
    </div>
    <div class="plist-head">
      <label class="prow-pick"><input type="checkbox" data-pick-all><span class="sr">Select every post on this page</span></label>
      <span class="ph-post" aria-hidden="true">Post</span><span class="ph-cat" aria-hidden="true">Category</span><span class="ph-status" aria-hidden="true">Status</span><span class="ph-act" aria-hidden="true">Manage</span>
    </div>
    <ul class="plist">
    <?php foreach ($posts as $p): $state = post_state($p); $date = $state === 'live' ? ($p['published_at'] ?: $p['created_at']) : $p['updated_at']; $ex = excerpt($p); ?>
      <li class="prow" data-row>
        <label class="prow-pick"><input type="checkbox" name="ids[]" value="<?= (int)$p['id'] ?>" data-pick><span class="sr">Select “<?= e($p['title']) ?>”</span></label>
        <a class="prow-cover" href="post.php?id=<?= (int)$p['id'] ?>" tabindex="-1" aria-hidden="true">
          <?php if ($p['cover_path']): ?><img src="<?= e(picture_url($p['cover_path'])) ?>" alt="" class="thumb" loading="lazy"><?php else: ?><span class="thumb none"><?= icon('image') ?></span><?php endif; ?>
        </a>
        <div class="prow-main">
          <a class="prow-title" href="post.php?id=<?= (int)$p['id'] ?>"><?= e($p['title']) ?></a>
          <?php if ($ex !== ''): ?><p class="prow-excerpt"><?= e($ex) ?></p><?php endif; ?>
          <div class="prow-meta">
            <span title="<?= $state === 'live' ? 'Published' : 'Last saved' ?>"><?= icon('clock') ?><?= e(date('j M Y', strtotime((string)$date))) ?></span>
            <span class="prow-slug"><?= icon('link') ?>/<?= $p['language'] === 'hi' ? 'hi/' : '' ?>blog/<?= e($p['slug']) ?></span>
            <?php if ($p['language'] === 'hi'): ?><span class="tag">हिंदी</span><?php endif; ?>
            <?php if ($p['is_pillar']): ?><span class="tag">Pillar</span><?php endif; ?>
            <?php if ($state === 'live'): ?>
              <span title="Views (one per reader a day)"><?= icon('eye') ?><span class="stat-n"><?= number_format((int)$p['view_count']) ?></span><span class="sr"> views</span></span>
              <span title="Likes"><?= icon('heart') ?><span class="stat-n"><?= number_format((int)$p['like_count']) ?></span><span class="sr"> likes</span></span>
            <?php endif; ?>
            <span class="chip prow-cat-inline"><?= e($p['category']) ?></span>
          </div>
        </div>
        <div class="prow-side">
          <div class="prow-cat"><span class="chip"><?= e($p['category']) ?></span></div>
          <div class="prow-status"><span class="pill <?= $state ?>"><?= icon($state === 'live' ? 'check-circle' : 'clock') ?><?= STATE_LABELS[$state] ?></span></div>
          <div class="prow-actions">
            <a class="icon-btn" href="preview.php?id=<?= (int)$p['id'] ?>" target="_blank" rel="noopener" title="Quick preview" aria-label="Preview “<?= e($p['title']) ?>”"><?= icon('eye') ?></a>
            <?php if ($state === 'live'): ?><a class="icon-btn" href="<?= e(post_url($p)) ?>" target="_blank" rel="noopener" title="Open on the website" aria-label="Open “<?= e($p['title']) ?>” on the website"><?= icon('external') ?></a><?php else: ?><span class="icon-btn is-off" title="Drafts are not on the website" aria-hidden="true"><?= icon('external') ?></span><?php endif; ?>
            <a class="icon-btn" href="post.php?id=<?= (int)$p['id'] ?>" title="Edit post" aria-label="Edit “<?= e($p['title']) ?>”"><?= icon('edit') ?></a>
            <button class="icon-btn danger" type="submit" name="only" value="<?= (int)$p['id'] ?>" title="Delete permanently" aria-label="Delete “<?= e($p['title']) ?>”"
                    data-confirm="Delete &quot;<?= e($p['title']) ?>&quot; for good? This cannot be undone."><?= icon('trash') ?></button>
          </div>
        </div>
      </li>
    <?php endforeach; ?>
    </ul>
  </form>

  <div class="pager">
    <p class="pager-info">Showing <b><?= $from ?>–<?= $to ?></b> of <b><?= $total ?></b> post<?= $total === 1 ? '' : 's' ?></p>
    <?php if ($pages > 1): ?>
    <nav class="pages" aria-label="Pages">
      <?php if ($page > 1): ?><a class="pg pg-step" href="<?= e(list_url(['page' => $page - 1])) ?>" rel="prev"><span aria-hidden="true">‹</span><span class="pg-word">Previous</span></a><?php else: ?><span class="pg pg-step is-off" aria-hidden="true"><span>‹</span><span class="pg-word">Previous</span></span><?php endif; ?>
      <?php foreach (page_numbers($page, $pages) as $n): ?>
        <?php if ($n === 0): ?><span class="pg-gap" aria-hidden="true">…</span>
        <?php elseif ($n === $page): ?><span class="pg" aria-current="page"><?= $n ?></span>
        <?php else: ?><a class="pg" href="<?= e(list_url(['page' => $n])) ?>" aria-label="Page <?= $n ?>"><?= $n ?></a><?php endif; ?>
      <?php endforeach; ?>
      <?php if ($page < $pages): ?><a class="pg pg-step" href="<?= e(list_url(['page' => $page + 1])) ?>" rel="next"><span class="pg-word">Next</span><span aria-hidden="true">›</span></a><?php else: ?><span class="pg pg-step is-off" aria-hidden="true"><span class="pg-word">Next</span><span>›</span></span><?php endif; ?>
    </nav>
    <?php endif; ?>
    <form class="per" method="get" action="posts.php">
      <?php foreach (['q' => $q, 'show' => $show !== 'all' ? $show : '', 'lang' => $lang, 'category' => $cat] as $k => $v): if ($v !== ''): ?><input type="hidden" name="<?= $k ?>" value="<?= e($v) ?>"><?php endif; endforeach; ?>
      <label>Rows <select name="per" data-autosend><?php foreach (PER_PAGE_CHOICES as $n): ?><option value="<?= $n ?>"<?= $n === $per ? ' selected' : '' ?>><?= $n ?></option><?php endforeach; ?></select></label>
      <noscript><button class="btn small" type="submit">Go</button></noscript>
    </form>
  </div>
<?php endif; ?>
</section>
<?php
page_end();

/** The n8n button next to "Add post" and its drop-down: on/off, category, status, address, key and the categories. */
function n8n_box(array $s): string
{
    $on = $s['enabled'] && $s['key_hash'] !== '';
    ob_start();
    ?>
<details class="n8n" data-menu>
  <summary class="btn n8n-btn" aria-label="n8n automation settings">
    <span class="n8n-logo" aria-hidden="true"><?= icon('flow') ?></span>n8n
    <span class="dot <?= $on ? 'on' : 'off' ?>" title="<?= $on ? 'On' : 'Off' ?>"></span><?= icon('chevron') ?>
  </summary>
  <div class="n8n-panel" role="group" aria-label="n8n automation">
    <div class="n8n-head">
      <span class="h-ico"><?= icon('flow') ?></span>
      <div><b>n8n automation</b><small>n8n sends new posts here by itself.</small></div>
      <span class="pill <?= $on ? 'live' : 'draft' ?>"><?= $on ? 'On' : 'Off' ?></span>
    </div>

    <form method="post" action="n8n-settings.php" class="n8n-form">
      <?= csrf_field() ?>
      <label class="switch"><input type="checkbox" name="enabled" value="1"<?= $s['enabled'] ? ' checked' : '' ?>><span class="switch-ui" aria-hidden="true"></span>
        <span>Accept posts from n8n</span></label>
      <label>Category for n8n posts
        <select name="category">
          <?php foreach (CATEGORIES as $c): ?><option value="<?= e($c) ?>"<?= $s['category'] === $c ? ' selected' : '' ?>><?= e($c) ?></option><?php endforeach; ?>
        </select>
        <span class="field-hint">Used when n8n sends no category.</span>
      </label>
      <label>Save n8n posts as
        <select name="status">
          <option value="draft"<?= $s['status'] === 'draft' ? ' selected' : '' ?>>Draft (you check and publish)</option>
          <option value="published"<?= $s['status'] === 'published' ? ' selected' : '' ?>>Published right away</option>
        </select>
      </label>
      <button class="btn primary small" type="submit"><?= icon('check') ?>Save settings</button>
    </form>

    <div class="n8n-sec">
      <span class="f-label">Address for n8n (POST)</span>
      <div class="copy-field"><input value="<?= e(n8n_url()) ?>" readonly aria-label="Address for n8n"><button type="button" class="icon-btn" data-copy-text="<?= e(n8n_url()) ?>" title="Copy" aria-label="Copy the address"><?= icon('copy') ?></button></div>
      <span class="f-label">Key (header <?= N8N_HEADER ?>)</span>
      <form method="post" action="n8n-settings.php" class="key-row"<?= $s['key_hash'] !== '' ? ' data-confirm="Make a new key? The old key stops working at once: update it in n8n too."' : '' ?>>
        <?= csrf_field() ?><input type="hidden" name="action" value="key">
        <code><?= $s['key_hash'] !== '' ? 'sxn8n_••••••••' . e($s['key_hint']) : 'No key yet' ?></code>
        <button class="btn small" type="submit"><?= icon('refresh') ?><?= $s['key_hash'] !== '' ? 'New key' : 'Make key' ?></button>
      </form>
      <?php if ($s['last_used'] !== ''): ?><p class="small muted">Last post from n8n: <?= e(time_ago($s['last_used'])) ?> · “<?= e(mb_strimwidth($s['last_post'], 0, 48, '…')) ?>”</p><?php endif; ?>
    </div>

    <div class="n8n-sec">
      <span class="f-label">Categories n8n can send</span>
      <ul class="cat-list">
        <?php foreach (CATEGORIES as $c): ?>
          <li><button type="button" data-copy-text="<?= e($c) ?>" title="Copy “<?= e($c) ?>”"><?= e($c) ?><?= $s['category'] === $c ? '<small>default</small>' : '' ?><?= icon('copy') ?></button></li>
        <?php endforeach; ?>
      </ul>
    </div>

    <details class="help n8n-help">
      <summary>How to set it up in n8n</summary>
      <ol>
        <li>Add an <b>HTTP Request</b> node: method <b>POST</b>, the address above.</li>
        <li>Headers: <code><?= N8N_HEADER ?></code> = your key.</li>
        <li>Body: JSON with <code>title</code> and <code>body</code> (HTML or plain text). Optional: <code>subtitle</code>, <code>summary</code>, <code>slug</code>, <code>language</code> (en/hi), <code>category</code>, <code>tags</code>, <code>seo_title</code>, <code>seo_description</code>. For a cover picture, send a form with a <code>cover</code> file instead (saved as WebP).</li>
      </ol>
<pre class="copy">{ "title": "…", "body": "&lt;p&gt;…&lt;/p&gt;", "category": "<?= e($s['category']) ?>" }</pre>
    </details>
  </div>
</details>
<?php
    return (string)ob_get_clean();
}
