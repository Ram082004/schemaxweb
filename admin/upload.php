<?php
/** Picture upload for the post editor. POST "image" with the X-CSRF-Token header; answers JSON. */
declare(strict_types=1);
require __DIR__ . '/inc/bootstrap.php';
require __DIR__ . '/inc/posts.php';

header('Content-Type: application/json; charset=utf-8');
require_admin();

function answer(array $data, int $status = 200): void
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

if (!is_post()) {
    answer(['ok' => false, 'error' => 'POST a picture.'], 405);
}
[$img, $error] = image_check($_FILES['image'] ?? null);
if (!$img) {
    answer(['ok' => false, 'error' => 'Picture: ' . ($error ?? 'choose a file.')], 400);
}
try {
    $path = image_store($img, post_str('name', 100));
} catch (RuntimeException $e) {
    error_log('admin upload: ' . $e->getMessage());
    answer(['ok' => false, 'error' => $e->getMessage() ?: 'The picture could not be saved.'], 500);
}
answer(['ok' => true, 'path' => $path, 'url' => SITE_URL . ltrim($path, '/')]);
