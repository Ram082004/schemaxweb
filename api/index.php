<?php
// Router for /api/* (see .htaccess). Returns JSON only, never HTML. Posts are written in /admin/;
// only published posts are ever returned (drafts never leave the admin).
// The website writes just two things here: a view and a like (POST, from this site only).
declare(strict_types=1);

date_default_timezone_set('Asia/Kolkata');
ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex');

function json_out(array $data, int $status = 200): void
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

/** config.php sits one level above public_html; for local testing it may sit next to api/. */
function config_file(): ?string
{
    foreach ([dirname(__DIR__, 2) . '/config.php', dirname(__DIR__) . '/config.php'] as $file) {
        if (is_file($file)) {
            return $file;
        }
    }
    return null;
}

function config(): array
{
    static $cfg = null;
    if ($cfg === null) {
        $file = config_file();
        $loaded = $file ? require $file : [];
        $cfg = is_array($loaded) ? $loaded : [];
    }
    return $cfg;
}

function db(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }
    $c = config();
    if (empty($c['db'])) {
        throw new RuntimeException('config.php missing');
    }
    $pdo = new PDO(
        sprintf('mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4', $c['host'] ?? 'localhost', (int)($c['port'] ?? 3306), $c['db']),
        (string)($c['user'] ?? ''),
        (string)($c['pass'] ?? ''),
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC, PDO::ATTR_EMULATE_PREPARES => false]
    );
    $pdo->exec("SET time_zone = '+05:30'");
    return $pdo;
}

const LIVE = "status = 'published'";
const SLUG = '[a-z0-9]+(?:-[a-z0-9]+)*';
const FIELDS = 'id, title, subtitle, summary, slug, language, translation_slug, seo_title, seo_description, tags, category, '
    . 'cover_path, cover_alt, is_pillar, LEAST(COALESCE(published_at, created_at), NOW()) AS published_at, revised_at, view_count, like_count, '
    . "CHAR_LENGTH(body) - CHAR_LENGTH(REPLACE(body, ' ', '')) + 1 AS words"; // about the word count, for the reading time

const VIEWS_PER_HOUR = 120; // views one IP address can add in an hour (more are not counted)
const LIKES_PER_HOUR = 30;  // likes and unlikes from one IP address in an hour

/** One post as the website needs it. */
function post_json(array $r): array
{
    $out = [
        'id'          => (int)$r['id'],
        'slug'        => $r['slug'],
        'language'    => $r['language'],
        'title'       => $r['title'],
        'subtitle'    => $r['subtitle'],
        'summary'     => $r['summary'],
        'category'    => $r['category'],
        'tags'        => array_values(array_filter(array_map('trim', explode(',', (string)$r['tags'])), 'strlen')),
        'cover'       => $r['cover_path'] ? ['path' => $r['cover_path'], 'alt' => (string)$r['cover_alt']] : null,
        'pillar'      => (bool)$r['is_pillar'],
        'published'   => $r['published_at'],
        'revised'     => $r['revised_at'],
        'seo'         => ['title' => $r['seo_title'], 'description' => $r['seo_description']],
        'translation' => $r['translation_slug'],
        'views'       => (int)$r['view_count'],
        'likes'       => (int)$r['like_count'],
        'words'       => (int)$r['words'],
    ];
    if (array_key_exists('body', $r)) {
        $out['body'] = $r['body'];
    }
    return $out;
}

/* ---------- views and likes ----------
 * Posts written in the admin keep their counts in blog_posts (view_count, like_count). The guides that are files
 * in the website (app/content/posts/) have no row there: their counts are kept in blog-stats/guides.json, next to
 * config.php (outside public_html). A like is remembered per browser (a random id the browser keeps) in
 * blog-stats/likes/, so one browser counts once per post and can take its like back.
 */

/** blog-stats/ next to config.php, made on first use. */
function stats_dir(): string
{
    $file = config_file();
    $dir = ($file ? dirname($file) : sys_get_temp_dir()) . '/blog-stats';
    if (!is_dir($dir . '/likes') && !@mkdir($dir . '/likes', 0700, true) && !is_dir($dir . '/likes')) {
        throw new RuntimeException('cannot create ' . $dir);
    }
    if (!is_file($dir . '/.htaccess')) {
        @file_put_contents($dir . '/.htaccess', "Require all denied\n"); // in case it ever ends up inside public_html
    }
    return $dir;
}

/** The post with this address in the database (any status), or null. */
function post_row(string $slug): ?array
{
    $st = db()->prepare('SELECT status, view_count, like_count FROM blog_posts WHERE slug = ? LIMIT 1');
    $st->execute([$slug]);
    return $st->fetch() ?: null;
}

/** A guide file of the website: its page is in the build (public_html/blog/<slug>/, or build/client/ when testing). */
function guide_exists(string $slug): bool
{
    foreach ([dirname(__DIR__), dirname(__DIR__) . '/build/client'] as $root) {
        if (is_file("$root/blog/$slug/index.html") || is_file("$root/hi/blog/$slug/index.html")) {
            return true;
        }
    }
    return false;
}

/** Counts of every guide file, and optionally adds to one of them (under a lock). */
function guide_counts(?string $slug = null, int $views = 0, int $likes = 0): array
{
    $fh = fopen(stats_dir() . '/guides.json', 'c+');
    if (!$fh) {
        throw new RuntimeException('cannot open guides.json');
    }
    $write = $slug !== null && ($views || $likes);
    flock($fh, $write ? LOCK_EX : LOCK_SH);
    $all = json_decode((string)stream_get_contents($fh), true);
    $all = is_array($all) ? $all : [];
    if ($write) {
        $row = ($all[$slug] ?? []) + ['views' => 0, 'likes' => 0];
        $all[$slug] = ['views' => max(0, (int)$row['views'] + $views), 'likes' => max(0, (int)$row['likes'] + $likes)];
        ftruncate($fh, 0);
        rewind($fh);
        fwrite($fh, json_encode($all, JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT));
        fflush($fh);
    }
    flock($fh, LOCK_UN);
    fclose($fh);
    return $all;
}

/** Adds 1 to (or takes 1 from) a count of a published post in the database. */
function db_add(string $slug, string $column, int $by): void
{
    $column = $column === 'like_count' ? 'like_count' : 'view_count';
    $value = $by > 0 ? "COALESCE($column, 0) + 1" : "GREATEST(COALESCE($column, 0) - 1, 0)";
    // updated_at = updated_at: a view or a like is not an edit (the column would change by itself on any UPDATE).
    db()->prepare("UPDATE blog_posts SET $column = $value, updated_at = updated_at WHERE slug = ? AND " . LIVE)->execute([$slug]);
}

/** [views, likes] of one post. */
function counts_of(string $slug, bool $inDb): array
{
    if ($inDb) {
        $r = post_row($slug);
        return [(int)($r['view_count'] ?? 0), (int)($r['like_count'] ?? 0)];
    }
    $r = guide_counts()[$slug] ?? [];
    return [(int)($r['views'] ?? 0), (int)($r['likes'] ?? 0)];
}

/** At most $max hits in $window seconds for one key; counts this hit when allowed. Files in the data folder. */
function allow(string $key, int $max, int $window = 3600): bool
{
    $base = (string)(config()['data_dir'] ?? '');
    $dir = rtrim($base !== '' ? $base : sys_get_temp_dir(), '/\\') . '/schemax-api';
    if (!is_dir($dir)) {
        @mkdir($dir, 0700, true);
    }
    $fh = @fopen($dir . '/' . hash('sha256', $key) . '.txt', 'c+');
    if (!$fh) {
        return true; // a file problem never stops readers
    }
    flock($fh, LOCK_EX);
    $raw = trim((string)stream_get_contents($fh));
    [$start, $n] = $raw === '' ? [0, 0] : array_map('intval', explode(' ', $raw) + [0, 0]);
    $now = time();
    if ($now - $start >= $window) {
        [$start, $n] = [$now, 0];
    }
    $ok = $n < $max;
    if ($ok) {
        ftruncate($fh, 0);
        rewind($fh);
        fwrite($fh, $start . ' ' . ($n + 1));
    }
    flock($fh, LOCK_UN);
    fclose($fh);
    if (mt_rand(1, 300) === 1) { // now and then, remove counters older than a day
        foreach (glob($dir . '/*.txt') ?: [] as $old) {
            if (@filemtime($old) < $now - 86400) {
                @unlink($old);
            }
        }
    }
    return $ok;
}

/** Search engines, link previews and scripts: their visits are not counted. */
function is_bot(): bool
{
    $ua = (string)($_SERVER['HTTP_USER_AGENT'] ?? '');
    return $ua === '' || preg_match('/bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|curl|wget|python|httpclient|java\/|go-http|okhttp|axios|node-fetch|scrapy|facebookexternalhit|whatsapp|telegram/i', $ua) === 1;
}

/** A view or like must come from a page of this website (the Origin header names the same host). */
function same_site(): bool
{
    $origin = (string)($_SERVER['HTTP_ORIGIN'] ?? '');
    $host = strtolower((string)preg_replace('/:\d+$/', '', (string)($_SERVER['HTTP_HOST'] ?? '')));
    if ($origin === '') {
        return ($_SERVER['HTTP_SEC_FETCH_SITE'] ?? 'same-origin') !== 'cross-site';
    }
    return strtolower((string)parse_url($origin, PHP_URL_HOST)) === $host;
}

$path = trim((string)parse_url($_SERVER['REQUEST_URI'] ?? '', PHP_URL_PATH), '/');
$path = (string)preg_replace('#^(.*/)?api/?#', '', $path);
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$isCount = (bool)preg_match('#^posts/(' . SLUG . ')/(view|like)$#', $path, $countMatch);

if ($method !== 'GET' && !($method === 'POST' && $isCount)) {
    json_out(['ok' => false, 'error' => 'Method not allowed'], 405);
}

try {
    // GET /api/health
    if ($path === 'health') {
        db()->query('SELECT 1');
        json_out(['ok' => true, 'db' => true]);
    }

    // GET /api/posts            live posts, newest first, without the body
    // GET /api/posts?full=1     ... with the body (the website build uses this)
    // GET /api/posts?lang=hi    ... in one language
    if ($path === 'posts') {
        $full = ($_GET['full'] ?? '') === '1';
        $sql = 'SELECT ' . FIELDS . ($full ? ', body' : '') . ' FROM blog_posts WHERE ' . LIVE;
        $args = [];
        if (in_array($_GET['lang'] ?? '', ['en', 'hi'], true)) {
            $sql .= ' AND language = ?';
            $args[] = $_GET['lang'];
        }
        $st = db()->prepare($sql . ' ORDER BY published_at DESC, id DESC');
        $st->execute($args);
        header('Cache-Control: public, max-age=60');
        json_out(['ok' => true, 'posts' => array_map('post_json', $st->fetchAll())]);
    }

    // GET /api/posts/{slug}     one live post with its body
    if (preg_match('#^posts/(' . SLUG . ')$#', $path, $m)) {
        $st = db()->prepare('SELECT ' . FIELDS . ', body FROM blog_posts WHERE slug = ? AND ' . LIVE . ' LIMIT 1');
        $st->execute([$m[1]]);
        $row = $st->fetch();
        if (!$row) {
            json_out(['ok' => false, 'error' => 'Post not found'], 404);
        }
        header('Cache-Control: public, max-age=60');
        json_out(['ok' => true, 'post' => post_json($row)]);
    }

    // GET /api/stats            views and likes of every post: { slug: [views, likes] } (the blog list)
    // GET /api/stats/{slug}     one post: { views, likes } (a post page that has counted its view already)
    if ($path === 'stats') {
        $out = [];
        foreach (guide_counts() as $slug => $r) {
            $out[$slug] = [(int)($r['views'] ?? 0), (int)($r['likes'] ?? 0)];
        }
        foreach (db()->query('SELECT slug, view_count, like_count FROM blog_posts WHERE ' . LIVE) as $r) {
            $out[$r['slug']] = [(int)$r['view_count'], (int)$r['like_count']];
        }
        header('Cache-Control: no-store');
        json_out(['ok' => true, 'stats' => (object)$out]);
    }
    if (preg_match('#^stats/(' . SLUG . ')$#', $path, $m)) {
        $row = post_row($m[1]);
        [$views, $likes] = counts_of($m[1], $row !== null);
        header('Cache-Control: no-store');
        json_out(['ok' => true, 'views' => $views, 'likes' => $likes]);
    }

    // POST /api/posts/{slug}/view   one view (the post page sends it once a day per browser)
    // POST /api/posts/{slug}/like   {"liked": true|false, "visitor": "<32 hex>"}: like, or take the like back
    if ($isCount && $method === 'POST') {
        [, $slug, $what] = $countMatch;
        if (!same_site() || !str_contains(strtolower((string)($_SERVER['CONTENT_TYPE'] ?? '')), 'json')) {
            json_out(['ok' => false, 'error' => 'Not allowed'], 403);
        }
        $row = post_row($slug);
        $inDb = $row !== null;
        if ($inDb ? $row['status'] !== 'published' : !guide_exists($slug)) {
            json_out(['ok' => false, 'error' => 'Post not found'], 404);
        }
        $ip = hash('sha256', 'ip|' . ($_SERVER['REMOTE_ADDR'] ?? ''));

        if ($what === 'view') {
            $counted = !is_bot() && allow('view:' . $ip, VIEWS_PER_HOUR);
            if ($counted) {
                $inDb ? db_add($slug, 'view_count', 1) : guide_counts($slug, 1, 0);
            }
            [$views, $likes] = counts_of($slug, $inDb);
            header('Cache-Control: no-store');
            json_out(['ok' => true, 'views' => $views, 'likes' => $likes, 'counted' => $counted]);
        }

        $in = json_decode((string)file_get_contents('php://input', false, null, 0, 2000), true);
        $visitor = is_array($in) ? (string)($in['visitor'] ?? '') : '';
        if (!preg_match('/^[a-f0-9]{32}$/', $visitor) || !is_bool($in['liked'] ?? null)) {
            json_out(['ok' => false, 'error' => 'Send {"liked": true|false, "visitor": "<32 hex>"}'], 400);
        }
        if (is_bot()) {
            json_out(['ok' => false, 'error' => 'Not allowed'], 403);
        }
        if (!allow('like:' . $ip, LIKES_PER_HOUR)) {
            json_out(['ok' => false, 'error' => 'Too many likes from here. Try again later.'], 429);
        }
        $liked = $in['liked'];
        $key = hash('sha256', $visitor . '|' . $slug);
        $marker = stats_dir() . '/likes/' . substr($key, 0, 2) . '/' . $key;
        $changed = false;
        if ($liked) {
            if (!is_dir(dirname($marker))) {
                @mkdir(dirname($marker), 0700, true);
            }
            $fh = @fopen($marker, 'x'); // fails if this browser liked the post already
            if ($fh) {
                fclose($fh);
                $changed = true;
            } elseif (!is_file($marker)) {
                throw new RuntimeException('cannot write ' . $marker);
            }
        } elseif (is_file($marker)) {
            $changed = @unlink($marker);
        }
        if ($changed) {
            $inDb ? db_add($slug, 'like_count', $liked ? 1 : -1) : guide_counts($slug, 0, $liked ? 1 : -1);
        }
        [$views, $likes] = counts_of($slug, $inDb);
        header('Cache-Control: no-store');
        json_out(['ok' => true, 'views' => $views, 'likes' => $likes, 'liked' => $liked]);
    }

    json_out(['ok' => false, 'error' => 'Not found'], 404);
} catch (Throwable $e) {
    error_log('api: ' . $e->getMessage());
    json_out(['ok' => false, 'error' => 'The blog database is not available right now.'], 503);
}
