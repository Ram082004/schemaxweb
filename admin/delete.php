<?php
/**
 * Deletes posts (POST only, with the form token): one (id) from the editor, or several (ids[]) from the
 * posts list. Their pictures stay in /uploads/.
 */
declare(strict_types=1);
require __DIR__ . '/inc/bootstrap.php';

$admin = require_admin();

if (is_post()) {
    // "only" is the Delete button of one row in the posts list (the ticked rows are sent with it, but not deleted).
    $ids = isset($_POST['only']) ? [$_POST['only']]
        : (isset($_POST['ids']) && is_array($_POST['ids']) ? $_POST['ids'] : [$_POST['id'] ?? 0]);
    $ids = array_values(array_unique(array_filter(array_map('intval', array_slice($ids, 0, 200)), fn ($n) => $n > 0)));
    if ($ids) {
        $marks = implode(',', array_fill(0, count($ids), '?'));
        $st = db()->prepare("SELECT title FROM blog_posts WHERE id IN ($marks)");
        $st->execute($ids);
        $titles = $st->fetchAll(PDO::FETCH_COLUMN);
        if ($titles) {
            db()->prepare("DELETE FROM blog_posts WHERE id IN ($marks)")->execute($ids);
            activity_log('post.delete', ['count' => count($titles), 'titles' => array_slice($titles, 0, 20)], $admin);
            flash(count($titles) === 1 ? 'Deleted "' . $titles[0] . '".' : count($titles) . ' posts deleted.');
        }
    }
}
$back = (string)($_POST['back'] ?? '');
redirect(preg_match('#^posts\.php(\?[A-Za-z0-9_=&%.+-]*)?$#', $back) ? $back : 'posts.php');
