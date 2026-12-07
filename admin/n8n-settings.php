<?php
/** Saves the n8n box of the Blog posts page: on/off, category and status of n8n posts, and the key. POST only. */
declare(strict_types=1);
require __DIR__ . '/inc/bootstrap.php';
require __DIR__ . '/inc/posts.php';
require __DIR__ . '/inc/n8n.php';

$admin = require_admin();
if (!is_post()) {
    redirect('posts.php');
}

$s = n8n_settings();
$action = post_str('action', 20);
try {
    if ($action === 'key') {
        $_SESSION['n8n_key'] = n8n_new_key($s); // shown once on the next page, then forgotten
        $s['enabled'] = true;                    // a key is made to be used
        n8n_save($s);
        activity_log('n8n.key', [], $admin);
    } else {
        $s['enabled'] = isset($_POST['enabled']);
        $cat = post_str('category', 50);
        $s['category'] = in_array($cat, CATEGORIES, true) ? $cat : CATEGORIES[0];
        $s['status'] = post_str('status', 20) === 'published' ? 'published' : 'draft';
        $newKey = $s['enabled'] && $s['key_hash'] === '';
        if ($newKey) {
            $_SESSION['n8n_key'] = n8n_new_key($s);
        }
        n8n_save($s);
        activity_log($s['enabled'] ? 'n8n.settings' : 'n8n.off',
            $s['enabled'] ? ['category' => $s['category'], 'status' => $s['status'], 'new_key' => $newKey] : [], $admin);
        flash($s['enabled']
            ? 'n8n settings saved. Posts from n8n go to "' . $s['category'] . '" when they name no category, and are saved as ' . ($s['status'] === 'published' ? 'published posts.' : 'drafts.')
            : 'n8n is off. The n8n address no longer accepts posts.');
    }
} catch (RuntimeException $e) {
    flash($e->getMessage(), 'error');
}
redirect('posts.php');
