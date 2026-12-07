<?php
/** Reading, checking and saving blog posts, and storing their pictures. */
declare(strict_types=1);

require_once __DIR__ . '/html.php';

const CATEGORIES = ['Mobile', 'Desktop & Laptop', 'Gaming Console', 'Drone'];
const LANGUAGES  = ['en' => 'English', 'hi' => 'Hindi'];
const SITE_NAME   = 'Schemax Schematics';    // the website's name (app/lib/site.ts)
const POST_TITLE_SUFFIX = ' | Schemax';      // added after a blog post's title in Google (app/routes/blog-post.tsx)
const PUBLIC_HOST = 'schemaxsolutions.com';  // shown in the Google preview
const SLUG_RE    = '/^[a-z0-9]+(?:-[a-z0-9]+)*$/';
/** Picture types that can be uploaded (every one is saved as WebP), by their real content, with the GD reader. */
const IMAGE_TYPES = [
    IMAGETYPE_JPEG => ['jpg', 'image/jpeg', 'imagecreatefromjpeg'],
    IMAGETYPE_PNG  => ['png', 'image/png', 'imagecreatefrompng'],
    IMAGETYPE_WEBP => ['webp', 'image/webp', 'imagecreatefromwebp'],
    IMAGETYPE_GIF  => ['gif', 'image/gif', 'imagecreatefromgif'],
    IMAGETYPE_BMP  => ['bmp', 'image/bmp', 'imagecreatefrombmp'],
    19             => ['avif', 'image/avif', 'imagecreatefromavif'], // IMAGETYPE_AVIF (PHP 8.1+)
];
const IMAGE_ACCEPT   = 'image/jpeg,image/png,image/webp,image/gif,image/bmp,image/avif'; // for <input type=file>
const IMAGE_MAX_SIDE = 2400;        // longer pictures are made smaller to this many pixels (wide or high)
const IMAGE_MAX_PX   = 40_000_000;  // pixels a picture may have before it is read (memory)
const WEBP_QUALITY   = 82;

/** A post is a draft or published; a published post is on the website after the next build (same rule as the API). */
const LIVE_SQL     = "status = 'published'";
const STATE_LABELS = ['draft' => 'Draft', 'live' => 'Published'];
/** Pictures that can be used by their address (Cover → URL): files of this website only. */
const PICTURE_PATH_RE = HTML_PICTURE_RE; // same rule as pictures inside a post (inc/html.php)

function slugify(string $text): string
{
    $text = strtolower(trim($text));
    if (function_exists('iconv')) {
        $ascii = @iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $text);
        if (is_string($ascii)) {
            $text = strtolower($ascii);
        }
    }
    return trim((string)preg_replace('/[^a-z0-9]+/', '-', $text), '-');
}

/** draft or live (published). */
function post_state(array $p): string
{
    return ($p['status'] ?? '') === 'published' ? 'live' : 'draft';
}

/** Site address of a picture path (/uploads/…), for <img src>. */
function picture_url(?string $path): string
{
    return $path ? SITE_URL . ltrim($path, '/') : '';
}

/**
 * A picture address typed in the Cover → URL box, as a site path (/uploads/blog/…), or null if it is
 * not a picture of this website. https://schemaxsolutions.com/uploads/… and /uploads/… both work.
 */
function picture_path_from_url(string $url): ?string
{
    $url = trim($url);
    $site = rtrim((string)config('site_url', 'https://schemaxsolutions.com'), '/');
    $here = (is_https() ? 'https://' : 'http://') . preg_replace('/[^A-Za-z0-9.:\[\]-]/', '', (string)($_SERVER['HTTP_HOST'] ?? '')) . rtrim(SITE_URL, '/');
    foreach ([$site, preg_replace('#^https://#', 'https://www.', $site), $here] as $prefix) {
        if ($prefix !== '' && str_starts_with($url, $prefix . '/') && preg_match('#^https?://#', $prefix)) {
            $url = substr($url, strlen($prefix));
            break;
        }
    }
    $path = (string)parse_url($url, PHP_URL_PATH);
    return ($path === $url && !str_contains($path, '..') && preg_match(PICTURE_PATH_RE, $path)) ? $path : null;
}

/** Address of the post on the website. */
function post_url(array $p): string
{
    return SITE_URL . (($p['language'] ?? 'en') === 'hi' ? 'hi/' : '') . 'blog/' . $p['slug'] . '/';
}

function post_blank(): array
{
    return [
        'id' => 0, 'title' => '', 'subtitle' => '', 'summary' => '', 'slug' => '', 'language' => 'en',
        'translation_slug' => '', 'seo_title' => '', 'seo_description' => '', 'seo_keywords' => '', 'tags' => '',
        'category' => CATEGORIES[0], 'body' => '', 'cover_path' => '', 'cover_alt' => '', 'status' => 'draft',
        'is_pillar' => 0, 'published_at' => null, 'created_at' => null, 'updated_at' => null,
        'view_count' => 0, 'like_count' => 0, 'revised_at' => null,
    ];
}

function post_find(int $id): ?array
{
    $st = db()->prepare('SELECT * FROM blog_posts WHERE id = ?');
    $st->execute([$id]);
    return $st->fetch() ?: null;
}

function post_with_slug(string $slug, int $exceptId): ?array
{
    $st = db()->prepare('SELECT id, title FROM blog_posts WHERE slug = ? AND id <> ? LIMIT 1');
    $st->execute([$slug, $exceptId]);
    return $st->fetch() ?: null;
}

/**
 * Reads the post form. Returns [values, errors, picture]. $old is the saved post (or a blank one).
 * The picture is checked here but stored (image_store) only when everything else is right.
 */
function post_from_form(array $old): array
{
    $err = [];
    $p = $old;

    $p['title'] = post_str('title', 255);
    $p['subtitle'] = post_str('subtitle', 255);
    $p['summary'] = post_str('summary', 2000);
    $p['language'] = array_key_exists(post_str('language'), LANGUAGES) ? post_str('language') : 'en';
    $p['category'] = in_array(post_str('category'), CATEGORIES, true) ? post_str('category') : CATEGORIES[0];
    $p['seo_title'] = post_str('seo_title', 255);
    $p['seo_description'] = post_str('seo_description', 300);
    $p['seo_keywords'] = post_str('seo_keywords', 255);
    $p['cover_alt'] = post_str('cover_alt', 255);
    $p['status'] = post_str('status') === 'published' ? 'published' : 'draft';
    $p['is_pillar'] = isset($_POST['is_pillar']) ? 1 : 0;

    if ($p['title'] === '') {
        $err[] = 'Add a title.';
    }

    $slug = strtolower(post_str('slug', 255));
    $p['slug'] = $slug !== '' ? $slug : slugify($p['title']);
    if ($p['slug'] === '') {
        $err[] = 'Type the address (slug) in English letters, e.g. mobile-schematic-kaise-padhe.';
    } elseif (!preg_match(SLUG_RE, $p['slug']) || strlen($p['slug']) > 200) {
        $err[] = 'The address (slug) may only use a–z, 0–9 and single hyphens, e.g. how-to-read-a-schematic.';
    } elseif ($other = post_with_slug($p['slug'], (int)$old['id'])) {
        $err[] = 'The address "' . $p['slug'] . '" is already used by "' . $other['title'] . '". Choose another one.';
    }

    $p['translation_slug'] = strtolower(post_str('translation_slug', 255));
    if ($p['translation_slug'] !== '' && (!preg_match(SLUG_RE, $p['translation_slug']) || $p['translation_slug'] === $p['slug'])) {
        $err[] = 'The other-language address must be the slug of a different post (a–z, 0–9 and hyphens).';
    }

    $tags = [];
    foreach (explode(',', post_str('tags', 2000)) as $t) {
        $t = trim((string)preg_replace('/\s+/u', ' ', $t));
        if ($t !== '' && mb_strlen($t) <= 40 && !in_array(mb_strtolower($t), array_map('mb_strtolower', $tags), true)) {
            $tags[] = $t;
        }
    }
    $p['tags'] = implode(', ', array_slice($tags, 0, 15));

    $raw = $_POST['body'] ?? '';
    $p['body'] = clean_html(is_string($raw) ? $raw : '');
    if (html_text($p['body']) === '' && !str_contains($p['body'], '<img')) {
        $err[] = 'Write the post (the body is empty).';
    } elseif (strlen($p['body']) > 2_000_000) {
        $err[] = 'The body is too long.';
    }

    // The first time a post is published, its date is now. It keeps that date when it is edited later.
    $first = $old['published_at'] ?? null;
    $p['published_at'] = $first && strtotime((string)$first) <= time()
        ? $first
        : ($p['status'] === 'published' ? date('Y-m-d H:i:s') : null);

    if ($old['id'] && isset($_POST['mark_revised'])) {
        $p['revised_at'] = date('Y-m-d H:i:s');
    }

    if (isset($_POST['remove_cover'])) {
        $p['cover_path'] = '';
    }
    [$img, $imgErr] = image_check($_FILES['cover'] ?? null);
    if ($imgErr) {
        $err[] = 'Cover picture: ' . $imgErr;
    }
    $coverUrl = post_str('cover_url', 500);
    if (!$img && post_str('cover_mode', 10) === 'url' && $coverUrl !== '') {
        $path = picture_path_from_url($coverUrl);
        if ($path === null && str_starts_with(strtolower($coverUrl), 'data:')) {
            // Normally the page turns a pasted data:image picture into an upload; this is when its script did not run.
            $err[] = 'Cover picture: that is the picture itself (data:image…), not an address. Paste it again, or save it on your PC and choose Upload.';
        } elseif ($path === null) {
            $err[] = 'Cover picture: use the address of a picture on this website (for example /uploads/blog/2026/12/board.jpg). '
                . 'For a picture from another site, save it and choose Upload.';
        } else {
            $p['cover_path'] = $path;
        }
    }
    if (($img || !empty($p['cover_path'])) && $p['cover_alt'] === '') {
        $err[] = 'Describe the cover picture in "Cover picture text" (for Google Images and screen readers).';
    }

    return [$p, $err, $img];
}

function post_save(array $p): int
{
    $cols = [
        'title', 'subtitle', 'summary', 'slug', 'language', 'translation_slug', 'seo_title', 'seo_description',
        'seo_keywords', 'tags', 'category', 'body', 'cover_path', 'cover_alt', 'status', 'is_pillar', 'published_at', 'revised_at',
    ];
    $values = [];
    foreach ($cols as $c) {
        $v = $p[$c] ?? null;
        // Empty optional text is stored as NULL, not as ''.
        $values[$c] = ($v === '' && !in_array($c, ['title', 'slug', 'body'], true)) ? null : $v;
    }
    if ($p['id']) {
        $set = implode(', ', array_map(fn ($c) => "`$c` = :$c", $cols));
        $values['id'] = (int)$p['id'];
        db()->prepare("UPDATE blog_posts SET $set WHERE id = :id")->execute($values);
        return (int)$p['id'];
    }
    $names = implode(', ', array_map(fn ($c) => "`$c`", $cols));
    $marks = implode(', ', array_map(fn ($c) => ":$c", $cols));
    db()->prepare("INSERT INTO blog_posts ($names) VALUES ($marks)")->execute($values);
    return (int)db()->lastInsertId();
}

/* ---------- pictures ---------- */

/** Can this server write WebP pictures? (PHP's GD extension with WebP: on at Hostinger and in MAMP.) */
function webp_ready(): bool
{
    return function_exists('imagewebp') && function_exists('gd_info') && !empty(gd_info()['WebP Support']);
}

/** The picture types this server can read, as "JPG, PNG, WebP …" for messages. */
function image_type_names(): string
{
    $names = [];
    foreach (IMAGE_TYPES as [$ext, , $reader]) {
        if (function_exists($reader)) {
            $names[] = $ext === 'webp' ? 'WebP' : strtoupper($ext);
        }
    }
    return implode(', ', $names);
}

/**
 * Checks an uploaded picture by its real content (not its name). Returns [picture, null],
 * [null, error] or [null, null] when no file was chosen.
 */
function image_check(mixed $file): array
{
    if (!is_array($file) || ($file['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_NO_FILE) {
        return [null, null];
    }
    $max = upload_limit_mb();
    if (in_array($file['error'], [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true)) {
        return [null, "it is larger than $max MB."];
    }
    if ($file['error'] !== UPLOAD_ERR_OK || !is_uploaded_file((string)$file['tmp_name'])) {
        return [null, 'it did not upload. Try again.'];
    }
    if ((int)$file['size'] > $max * 1048576) {
        return [null, "it is larger than $max MB."];
    }
    if (!webp_ready()) {
        return [null, 'this server cannot save WebP pictures (PHP needs the GD extension with WebP). Ask the host to turn it on.'];
    }
    $info = @getimagesize((string)$file['tmp_name']);
    $type = $info ? (IMAGE_TYPES[$info[2]] ?? null) : null;
    if (!$type || !function_exists($type[2])) {
        return [null, 'use a ' . image_type_names() . ' picture. (iPhone HEIC photos: export them as JPG first.)'];
    }
    if (class_exists('finfo')) {
        $mime = (new finfo(FILEINFO_MIME_TYPE))->file((string)$file['tmp_name']);
        if (!in_array($mime, [$type[1], 'image/x-ms-bmp'], true) && !($type[0] === 'avif' && $mime === 'application/octet-stream')) {
            return [null, 'the file is not a real picture.'];
        }
    }
    if ($info[0] < 1 || $info[1] < 1 || $info[0] > 12000 || $info[1] > 12000 || $info[0] * $info[1] > IMAGE_MAX_PX) {
        return [null, 'the picture is too big: at most 40 megapixels (for example 8000 × 5000).'];
    }
    return [['tmp' => (string)$file['tmp_name'], 'name' => (string)$file['name'], 'type' => $info[2], 'w' => $info[0], 'h' => $info[1]], null];
}

/**
 * Saves a checked picture as WebP in /uploads/blog/YYYY/MM/ and returns its site path. Every type is
 * turned into WebP; photos taken sideways are turned upright; pictures over IMAGE_MAX_SIDE are made smaller.
 * Throws RuntimeException with a message for the admin.
 */
function image_store(array $img, string $nameHint = ''): string
{
    $sub = date('Y/m');
    $dir = SITE_ROOT . '/uploads/blog/' . $sub;
    if (!is_dir($dir) && !@mkdir($dir, 0755, true) && !is_dir($dir)) {
        throw new RuntimeException('Cannot create the folder uploads/blog/' . $sub . '.');
    }
    uploads_protect();
    $stem = substr(slugify($nameHint !== '' ? $nameHint : pathinfo($img['name'], PATHINFO_FILENAME)), 0, 60);
    $name = ($stem !== '' ? $stem : 'image') . '-' . bin2hex(random_bytes(4)) . '.webp';
    $dest = $dir . '/' . $name;

    $turn = image_turn($img);
    $big = max($img['w'], $img['h']) > IMAGE_MAX_SIDE;
    if ($img['type'] === IMAGETYPE_WEBP && !$turn && !$big) {
        // Already WebP and small enough: kept as it is (no second loss of quality; animations stay).
        if (!move_uploaded_file($img['tmp'], $dest)) {
            throw new RuntimeException('Cannot save the picture.');
        }
    } else {
        image_to_webp($img, $dest, $turn);
    }
    @chmod($dest, 0644);
    return '/uploads/blog/' . $sub . '/' . $name;
}

/** Degrees to turn a JPEG photo upright (from its EXIF orientation), or 0. */
function image_turn(array $img): int
{
    if ($img['type'] !== IMAGETYPE_JPEG || !function_exists('exif_read_data')) {
        return 0;
    }
    $exif = @exif_read_data($img['tmp']);
    return [3 => 180, 6 => -90, 8 => 90][(int)($exif['Orientation'] ?? 1)] ?? 0;
}

/** Reads the picture with GD and writes it as WebP to $dest. */
function image_to_webp(array $img, string $dest, int $turn): void
{
    $limit = ini_get('memory_limit');
    if ($limit !== '-1') {
        @ini_set('memory_limit', '512M'); // a 40-megapixel picture needs about 160 MB while it is converted
    }
    $reader = IMAGE_TYPES[$img['type']][2];
    $im = @$reader($img['tmp']);
    if (!$im) {
        throw new RuntimeException('The picture could not be read. Save it again as JPG or PNG and try once more.');
    }
    try {
        if (!imageistruecolor($im)) {
            imagepalettetotruecolor($im);
        }
        imagealphablending($im, false);
        imagesavealpha($im, true);
        if ($turn !== 0) {
            $turned = imagerotate($im, $turn, 0);
            if ($turned) {
                imagedestroy($im);
                $im = $turned;
            }
        }
        $w = imagesx($im);
        $h = imagesy($im);
        if (max($w, $h) > IMAGE_MAX_SIDE) {
            $scale = IMAGE_MAX_SIDE / max($w, $h);
            $nw = max(1, (int)round($w * $scale));
            $nh = max(1, (int)round($h * $scale));
            $small = imagecreatetruecolor($nw, $nh);
            imagealphablending($small, false);
            imagesavealpha($small, true);
            imagefill($small, 0, 0, imagecolorallocatealpha($small, 0, 0, 0, 127));
            imagecopyresampled($small, $im, 0, 0, 0, 0, $nw, $nh, $w, $h);
            imagedestroy($im);
            $im = $small;
        }
        $tmp = $dest . '.part';
        if (!imagewebp($im, $tmp, WEBP_QUALITY) || !@rename($tmp, $dest)) {
            @unlink($tmp);
            throw new RuntimeException('Cannot save the picture as WebP.');
        }
    } finally {
        imagedestroy($im);
        if ($limit !== false && $limit !== '-1') {
            @ini_set('memory_limit', $limit);
        }
    }
}

/** Nothing in /uploads/ may run as a script or list the folder. */
function uploads_protect(): void
{
    $file = SITE_ROOT . '/uploads/.htaccess';
    if (is_file($file)) {
        return;
    }
    @file_put_contents($file, <<<'HTACCESS'
# Pictures only (written by the admin). Nothing in this folder may run as a script.
Options -Indexes
<FilesMatch "(?i)\.(php\d?|phtml|phar|pl|py|cgi|sh|html?|svg|js)$">
  Require all denied
</FilesMatch>
<IfModule mod_headers.c>
  Header set X-Content-Type-Options "nosniff"
</IfModule>

HTACCESS);
}
