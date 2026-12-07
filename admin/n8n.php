<?php
/**
 * n8n → new blog post. n8n's "HTTP Request" node POSTs here with the header X-Api-Key: <key from the admin>.
 *
 *   JSON (Content-Type: application/json) or a form (multipart/form-data, which can also carry a "cover" file):
 *     title*   body* (HTML; plain text with blank lines between paragraphs works too)
 *     subtitle, summary, slug, language (en|hi), category (one of the admin's categories), tags (text or list),
 *     seo_title, seo_description, seo_keywords, cover_alt, pillar (true|false)
 *
 * The post is saved as a draft or published, as set in the admin (Blog posts → n8n). The body is cleaned like
 * a post written in the admin; the cover is saved as WebP. Answers JSON: { ok, id, slug, status, url, edit }.
 */
declare(strict_types=1);
define('ADMIN_HOOK', true);
$_SERVER['HTTP_ACCEPT'] = 'application/json'; // error pages from bootstrap answer in JSON too
require __DIR__ . '/inc/bootstrap.php';
require __DIR__ . '/inc/posts.php';
require __DIR__ . '/inc/n8n.php';

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex, nofollow');
header('Cache-Control: no-store');

const N8N_FAILS_PER_IP = 10;   // wrong keys per IP in 15 minutes
const N8N_POSTS_PER_HOUR = 30; // posts n8n may send in one hour

function reply(array $data, int $status = 200): void
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

if (!is_post()) {
    reply(['ok' => false, 'error' => 'Send the post with POST (see the n8n box on the Blog posts page of the admin).'], 405);
}

$ip = client_ip();
if (($wait = rl_wait('n8n-ip:' . $ip, N8N_FAILS_PER_IP)) > 0) {
    header('Retry-After: ' . $wait);
    reply(['ok' => false, 'error' => 'Too many wrong keys. Wait ' . wait_text($wait) . '.'], 429);
}

$settings = n8n_settings();
$sent = (string)($_SERVER['HTTP_X_API_KEY'] ?? '');
if ($sent === '' && preg_match('/^Bearer\s+(\S+)$/i', (string)($_SERVER['HTTP_AUTHORIZATION'] ?? ''), $m)) {
    $sent = $m[1];
}
if (!n8n_key_ok($settings, $sent)) {
    rl_hit('n8n-ip:' . $ip);
    reply(['ok' => false, 'error' => 'Wrong or missing key. Send the key from the admin in the ' . N8N_HEADER . ' header.'], 401);
}
if (!$settings['enabled']) {
    reply(['ok' => false, 'error' => 'n8n is turned off in the admin (Blog posts → n8n).'], 403);
}
if (($wait = rl_wait('n8n-posts', N8N_POSTS_PER_HOUR, 3600)) > 0) {
    header('Retry-After: ' . $wait);
    reply(['ok' => false, 'error' => 'n8n sent ' . N8N_POSTS_PER_HOUR . ' posts this hour. Wait ' . wait_text($wait) . '.'], 429);
}

// JSON body, or form fields (+ a cover file).
$in = $_POST;
if (str_contains(strtolower((string)($_SERVER['CONTENT_TYPE'] ?? '')), 'json')) {
    $in = json_decode((string)file_get_contents('php://input', false, null, 0, 3_000_000), true);
    if (!is_array($in)) {
        reply(['ok' => false, 'error' => 'The body is not valid JSON.'], 400);
    }
} elseif (!$in && empty($_FILES) && (int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 0) {
    reply(['ok' => false, 'error' => 'Too large to send (pictures up to ' . upload_limit_mb() . ' MB).'], 413);
}
$text = function (string $key) use ($in): string {
    $v = $in[$key] ?? '';
    if (is_array($v)) {
        $v = implode(', ', array_filter($v, 'is_scalar'));
    }
    return is_scalar($v) ? trim((string)$v) : '';
};

// Text without paragraphs or headings (plain text, maybe with <b> or <a>): each block between blank lines
// becomes a paragraph. Plain text is escaped; inline tags stay and are cleaned with the rest (post_from_form).
$body = $text('body');
if ($body !== '' && !preg_match('#<(p|h[1-6]|ul|ol|table|blockquote|div|pre|hr|img|figure)\b#i', $body)) {
    $inline = preg_match('/<[a-z][^>]*>/i', $body) === 1;
    $paras = array_filter(preg_split('/\R\s*\R/', $body) ?: [], fn ($p) => trim($p) !== '');
    $body = implode('', array_map(fn ($p) => '<p>' . nl2br($inline ? trim($p) : e(trim($p)), false) . '</p>', $paras));
}

$slug = slugify($text('slug') !== '' ? $text('slug') : $text('title'));
$category = $text('category');
$cover = $_FILES['cover'] ?? null;
$hasCover = is_array($cover) && ($cover['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE;

// The admin's own form rules check and clean everything (inc/posts.php).
$_POST = [
    'title'           => $text('title'),
    'subtitle'        => $text('subtitle'),
    'summary'         => $text('summary'),
    'slug'            => $slug !== '' ? n8n_free_slug($slug) : '',
    'language'        => $text('language') === 'hi' ? 'hi' : 'en',
    'category'        => in_array($category, CATEGORIES, true) ? $category : $settings['category'],
    'tags'            => $text('tags'),
    'seo_title'       => $text('seo_title'),
    'seo_description' => $text('seo_description'),
    'seo_keywords'    => $text('seo_keywords'),
    'cover_alt'       => $text('cover_alt') !== '' ? $text('cover_alt') : ($hasCover ? $text('title') : ''),
    'status'          => $settings['status'],
    'body'            => $body,
];
if (filter_var($in['pillar'] ?? false, FILTER_VALIDATE_BOOLEAN)) {
    $_POST['is_pillar'] = '1';
}

[$post, $errors, $img] = post_from_form(post_blank());
if ($category !== '' && !in_array($category, CATEGORIES, true)) {
    $errors[] = 'Unknown category "' . $category . '". Use one of: ' . implode(', ', CATEGORIES) . '.';
}
if ($errors) {
    reply(['ok' => false, 'error' => $errors[0], 'errors' => $errors], 400);
}

try {
    if ($img) {
        $post['cover_path'] = image_store($img, $post['slug']);
    }
    $id = post_save($post);
    activity_log('n8n.post', ['id' => $id, 'title' => $post['title'], 'status' => $post['status']], ['username' => 'n8n', 'name' => 'n8n']);
} catch (Throwable $e) {
    error_log('admin n8n: ' . $e->getMessage());
    reply(['ok' => false, 'error' => $e instanceof RuntimeException ? $e->getMessage() : 'The post could not be saved. Try again.'], 500);
}
rl_hit('n8n-posts', 3600);

$settings['last_used'] = date('Y-m-d H:i:s');
$settings['last_post'] = $post['title'];
try {
    n8n_save($settings);
} catch (RuntimeException $e) {
    error_log('admin n8n: ' . $e->getMessage());
}

$site = site_origin();
reply([
    'ok'     => true,
    'id'     => $id,
    'slug'   => $post['slug'],
    'status' => $post['status'],
    'url'    => $site . post_url($post),
    'edit'   => $site . ADMIN_URL . 'post.php?id=' . $id,
], 201);
