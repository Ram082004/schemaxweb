<?php
/** Preview of a saved post (drafts too), laid out like the blog page. Admin only; never indexed. */
declare(strict_types=1);
require __DIR__ . '/inc/bootstrap.php';
require __DIR__ . '/inc/posts.php';

$admin = require_admin();
$p = post_find((int)($_GET['id'] ?? 0));
if (!$p) {
    flash('That post does not exist (it may have been deleted).', 'warn');
    redirect('posts.php');
}
$state = post_state($p);
// Cancel closes this tab (the preview opens in a new one); if the browser keeps it open, it goes back here.
$back = ($_GET['from'] ?? '') === 'edit' ? 'post.php?id=' . (int)$p['id'] : 'posts.php';
$words = count(preg_split('/\s+/u', html_text((string)$p['body']), -1, PREG_SPLIT_NO_EMPTY));

page_head('Preview: ' . $p['title']);
?>
<div class="preview-bar">
  <span class="row"><b>Preview</b> <span class="pill <?= $state ?>"><?= icon($state === 'live' ? 'check-circle' : 'clock') ?><?= STATE_LABELS[$state] ?></span>
    <span class="small"><?= $state === 'live' ? 'This is how it looks on the blog.' : 'A draft: only you can see it.' ?></span></span>
  <span class="row">
    <a class="btn small" href="post.php?id=<?= (int)$p['id'] ?>"><?= icon('edit') ?>Edit</a>
    <?php if ($state === 'live'): ?><a class="btn small" href="<?= e(post_url($p)) ?>" target="_blank" rel="noopener"><?= icon('external') ?>On the website</a><?php endif; ?>
    <a class="btn small cancel" href="<?= e($back) ?>" data-close-preview title="Close the preview (Esc)"><?= icon('x') ?>Cancel</a>
  </span>
</div>
<article class="article" lang="<?= $p['language'] === 'hi' ? 'hi' : 'en' ?>">
  <div class="article-meta">
    <span class="chip"><?= e($p['category']) ?></span>
    <span><?= e(date('j M Y', strtotime((string)($p['published_at'] ?: $p['updated_at'])))) ?></span>
    <span>· <?= max(1, (int)round($words / 200)) ?> min read</span>
  </div>
  <h1><?= e($p['title']) ?></h1>
  <?php if ($p['subtitle']): ?><p class="subtitle"><?= e($p['subtitle']) ?></p><?php endif; ?>
  <?php if ($p['cover_path']): ?><img class="cover" src="<?= e(picture_url($p['cover_path'])) ?>" alt="<?= e($p['cover_alt']) ?>"><?php endif; ?>
  <?php if ($p['summary']): ?><p class="summary"><?= e($p['summary']) ?></p><?php endif; ?>
  <div class="post-html">
    <?= clean_html((string)$p['body']) /* cleaned when saved; cleaned again here in case the table was edited by hand */ ?>
  </div>
</article>
</body>
</html>
<?php
