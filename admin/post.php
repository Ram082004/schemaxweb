<?php
/**
 * Blog studio: write a new post or edit one (post.php?id=12). Same layout as the W2R post editor:
 * title, status and category on top; subtitle and cover; the editor; SEO settings with a Google preview.
 */
declare(strict_types=1);
require __DIR__ . '/inc/bootstrap.php';
require __DIR__ . '/inc/posts.php';

$admin = require_admin();

$id = (int)($_GET['id'] ?? $_POST['id'] ?? 0);
$saved = $id ? post_find($id) : post_blank();
if (!$saved) {
    flash('That post does not exist (it may have been deleted).', 'warn');
    redirect('posts.php');
}

$post = $saved;
$errors = [];

if (is_post()) {
    [$post, $errors, $img] = post_from_form($saved);
    if (!$errors) {
        try {
            if ($img) {
                $post['cover_path'] = image_store($img, $post['slug']);
            }
            $newId = post_save($post);
            $live = $post['status'] === 'published';
            $wasLive = ($saved['status'] ?? '') === 'published';
            activity_log(
                !$saved['id'] ? ($live ? 'post.publish_new' : 'post.create')
                    : ($live && !$wasLive ? 'post.publish' : (!$live && $wasLive ? 'post.unpublish' : 'post.edit')),
                ['id' => $newId, 'title' => $post['title'], 'status' => $post['status']],
                $admin
            );
            flash($saved['id']
                ? ($live ? 'Post updated. The blog shows the new version now.' : 'Draft saved. Only you can see it.')
                : ($live ? 'Post published. It is on the blog now.' : 'Draft created. Only you can see it until you publish it.'));
            redirect('post.php?id=' . $newId);
        } catch (PDOException $e) {
            error_log('admin post save: ' . $e->getMessage());
            $errors[] = $e->getCode() === '23000' ? 'That address (slug) is already used by another post.' : 'The post could not be saved. Try again.';
        } catch (RuntimeException $e) {
            $errors[] = 'Cover picture: ' . $e->getMessage();
        }
    }
    if ($img) {
        $errors[] = 'Choose the cover picture again (files are not kept when the form has a problem).';
    }
}

$isNew = !$saved['id'];
$state = post_state($saved);
$coverMode = (is_post() && post_str('cover_mode', 10) === 'url') ? 'url' : 'file';
$saveLabel = $post['status'] === 'published' ? ($isNew ? 'Publish post' : 'Update post') : 'Save draft';

$actions = '';
if (!$isNew) {
    $actions .= '<span class="pill ' . $state . '">' . icon($state === 'live' ? 'check-circle' : 'clock') . STATE_LABELS[$state] . '</span>';
    $actions .= '<a class="btn small" href="preview.php?id=' . (int)$saved['id'] . '&amp;from=edit" target="_blank" rel="noopener">' . icon('eye') . 'Preview</a>';
    if ($state === 'live') {
        $actions .= '<a class="btn small" href="' . e(post_url($saved)) . '" target="_blank" rel="noopener">' . icon('external') . 'On the website</a>';
    }
}
$actions .= '<a class="btn small cancel" href="posts.php">' . icon('x') . 'Cancel</a>';

page_start($isNew ? 'New post' : 'Edit: ' . $saved['title'], $admin, 'posts', ['editor.js']);
page_title('Blog posts', $isNew ? 'Add post' : 'Edit post',
    $isNew ? 'Write the post, add a cover picture, then publish it or keep it as a draft.' : 'Change the post and save. A published post changes on the blog as soon as you save.',
    $actions);
form_errors($errors);
?>
<form method="post" action="post.php<?= $isNew ? '' : '?id=' . (int)$saved['id'] ?>" enctype="multipart/form-data" class="card studio" id="post-form"
      data-studio<?= $isNew ? ' data-autofill' : '' ?> data-new="<?= $isNew ? '1' : '0' ?>" data-host="<?= e(PUBLIC_HOST) ?>" data-title-suffix="<?= e(POST_TITLE_SUFFIX) ?>">
  <?= csrf_field() ?>
  <input type="hidden" name="id" value="<?= (int)$saved['id'] ?>">
  <input type="hidden" name="MAX_FILE_SIZE" value="<?= upload_limit_mb() * 1048576 ?>">

  <div class="studio-grid">
    <div class="g4">
      <label><span class="f-label">Post title</span>
        <input name="title" class="title-input" value="<?= e($post['title']) ?>" required maxlength="255" placeholder="Enter post title…" data-slug-source data-seo="title" data-len="40,70">
      </label>
      <label><span class="f-label">Status</span>
        <select name="status" data-status>
          <option value="draft"<?= $post['status'] !== 'published' ? ' selected' : '' ?>>Draft</option>
          <option value="published"<?= $post['status'] === 'published' ? ' selected' : '' ?>>Published</option>
        </select>
      </label>
      <label><span class="f-label">Category</span>
        <select name="category">
          <?php foreach (CATEGORIES as $c): ?><option value="<?= e($c) ?>"<?= $post['category'] === $c ? ' selected' : '' ?>><?= e($c) ?></option><?php endforeach; ?>
        </select>
      </label>
    </div>

    <div class="g2">
      <label><span class="f-label">Sub title <span class="muted">optional</span></span>
        <input name="subtitle" value="<?= e($post['subtitle']) ?>" maxlength="255" placeholder="Brief summary of the story…" data-seo="subtitle" data-len="60,140" data-len-empty="Optional">
      </label>

      <div class="cover-field" data-cover data-mode="<?= $coverMode ?>">
        <div class="f-label">
          <span>Cover image</span>
          <span class="mode" role="group" aria-label="How to add the cover">
            <button type="button" data-set-mode="file" aria-pressed="<?= $coverMode === 'file' ? 'true' : 'false' ?>">Upload</button>
            <button type="button" data-set-mode="url" aria-pressed="<?= $coverMode === 'url' ? 'true' : 'false' ?>">URL</button>
          </span>
        </div>
        <input type="hidden" name="cover_mode" value="<?= $coverMode ?>">
        <div class="cover-pick">
          <div>
            <label class="drop" data-pane="file"<?= $coverMode === 'url' ? ' hidden' : '' ?>>
              <?= icon('upload') ?><span data-drop-text><?= $post['cover_path'] ? 'Replace image' : 'Upload image' ?></span>
              <input type="file" name="cover" accept="<?= IMAGE_ACCEPT ?>" data-cover-file>
            </label>
            <div class="url-field" data-pane="url"<?= $coverMode === 'file' ? ' hidden' : '' ?>>
              <?= icon('link') ?>
              <input name="cover_url" value="<?= e(is_post() ? post_str('cover_url', 500) : '') ?>" placeholder="/uploads/blog/2026/12/board.jpg" aria-label="Address of a picture on this website" data-cover-url autocapitalize="none" spellcheck="false">
            </div>
          </div>
          <div class="cover-thumb" data-thumb<?= $post['cover_path'] ? '' : ' hidden' ?>>
            <img src="<?= e(picture_url($post['cover_path'])) ?>" alt="" data-thumb-img>
            <button type="button" data-cover-remove title="Remove the cover picture" aria-label="Remove the cover picture"><?= icon('x') ?></button>
          </div>
        </div>
        <?php $coverDropped = is_post() && isset($_POST['remove_cover']) && $post['cover_path'] === '' && ($saved['cover_path'] ?? '') !== ''; ?>
        <input type="checkbox" name="remove_cover" value="1" hidden data-cover-removed data-saved-src="<?= e(picture_url($saved['cover_path'] ?? '')) ?>"<?= $coverDropped ? ' checked' : '' ?>>
        <span class="field-hint" data-pane-hint="file"<?= $coverMode === 'url' ? ' hidden' : '' ?>><?= e(image_type_names() ?: 'JPG, PNG or WebP') ?>, up to <?= upload_limit_mb() ?> MB: saved as WebP. 1200 × 630 looks best when shared.</span>
        <span class="field-hint" data-pane-hint="url"<?= $coverMode === 'file' ? ' hidden' : '' ?>>A picture already on this website, e.g. one uploaded for another post.</span>
        <label style="margin-top:.7rem"><span class="f-label">Cover picture text <span class="muted">what the picture shows</span></span>
          <input name="cover_alt" value="<?= e($post['cover_alt']) ?>" maxlength="255" placeholder="e.g. iPhone 13 logic board under a microscope" data-len="10,125" data-len-empty="Needed only with a cover">
        </label>
      </div>
    </div>

    <div>
      <div class="f-label"><span>Story content</span><span class="muted" style="text-transform:none;letter-spacing:0;font-weight:500">Heading 2 for each main step makes the “On this page” list</span></div>
      <textarea name="body" id="body" rows="22" data-editor><?= e($post['body']) ?></textarea>
      <div class="len-check" data-len-check hidden>
        <div class="len-check-head">
          <b><span class="h-ico"><?= icon('chart') ?></span>Length check</b>
          <small>A good guide: 800–2,500 words, a Heading 2 every 150–400 words, paragraphs of 2–4 sentences, sentences of 12–20 words.</small>
        </div>
        <ul class="len-rows" data-len-rows></ul>
      </div>
    </div>

    <h2 class="section-title"><span class="h-ico"><?= icon('search-doc') ?></span>SEO settings</h2>
    <div class="panel">
      <label><span class="f-label">Excerpt <span class="muted">meta summary, shown first and on cards</span></span>
        <textarea name="summary" rows="3" maxlength="2000" data-len="150,350" placeholder="Two or three sentences: the short answer, shown first and on cards…" data-seo="summary"><?= e($post['summary']) ?></textarea>
      </label>
      <div class="g2">
        <label><span class="f-label">Meta title</span>
          <input name="seo_title" value="<?= e($post['seo_title']) ?>" maxlength="255" placeholder="Search engine title (empty = post title)" data-seo="seo_title" data-len="40,60" data-len-extra="<?= strlen(POST_TITLE_SUFFIX) ?>" data-len-extra-label=" in Google (with “<?= e(trim(POST_TITLE_SUFFIX)) ?>”)" data-len-empty="Empty: the post title is used">
        </label>
        <label><span class="f-label">Meta description</span>
          <textarea name="seo_description" rows="3" maxlength="300" data-len="120,160" data-len-empty="Empty: the excerpt is used" placeholder="Search engine description (empty = the excerpt)" data-seo="seo_description"><?= e($post['seo_description']) ?></textarea>
        </label>
      </div>

      <div class="serp" data-serp hidden>
        <div class="serp-top">
          <span class="f-label" style="margin:0">Google preview</span>
          <span class="serp-badges"><span class="badge" data-serp-tlen></span><span class="badge" data-serp-dlen></span></span>
        </div>
        <div class="serp-body">
          <div class="serp-url" data-serp-url></div>
          <div class="serp-title" data-serp-title></div>
          <div class="serp-desc" data-serp-desc></div>
        </div>
        <ul class="serp-notes" data-serp-notes hidden></ul>
      </div>

      <div class="g2">
        <label><span class="f-label">Meta keywords <span class="muted">for your planning</span></span>
          <input name="seo_keywords" value="<?= e($post['seo_keywords']) ?>" maxlength="255" placeholder="Keywords separated by commas…" data-seo="seo_keywords" data-len-items="3,8" data-len-unit="keywords">
        </label>
        <label><span class="f-label">Tags</span>
          <input name="tags" value="<?= e($post['tags']) ?>" maxlength="2000" placeholder="Samsung, iPhone, Vivo…" data-len-items="2,6" data-len-unit="tags">
        </label>
      </div>
    </div>

    <h2 class="section-title"><span class="h-ico"><?= icon('globe') ?></span>Address and language</h2>
    <div class="panel">
      <div class="g3">
        <label><span class="f-label">Slug <span class="muted">a–z, 0–9, hyphens</span></span>
          <input name="slug" value="<?= e($post['slug']) ?>" maxlength="200" pattern="[a-z0-9]+(-[a-z0-9]+)*" data-slug<?= $post['slug'] === '' ? ' data-slug-auto' : '' ?> autocapitalize="none" spellcheck="false" placeholder="made from the title" data-seo="slug" data-len="15,60" data-len-empty="Made from the title">
        </label>
        <label><span class="f-label">Language</span>
          <select name="language" data-seo="language">
            <?php foreach (LANGUAGES as $k => $v): ?><option value="<?= e($k) ?>"<?= $post['language'] === $k ? ' selected' : '' ?>><?= e($v) ?></option><?php endforeach; ?>
          </select>
        </label>
        <label><span class="f-label">Other-language version <span class="muted">its slug</span></span>
          <input name="translation_slug" value="<?= e($post['translation_slug']) ?>" maxlength="200" autocapitalize="none" spellcheck="false" placeholder="optional">
        </label>
      </div>
      <?php if ($state === 'live'): ?><p class="small warn-text" style="margin:0">This post is published: changing the slug breaks links people already have.</p><?php endif; ?>
      <div class="checks-row">
        <label class="check"><input type="checkbox" name="is_pillar" value="1"<?= $post['is_pillar'] ? ' checked' : '' ?>> Pillar post (main guide of its topic, shown first)</label>
        <?php if (!$isNew): ?>
          <label class="check"><input type="checkbox" name="mark_revised" value="1"> The content really changed: show today as the “Updated” date</label>
        <?php endif; ?>
      </div>
      <?php if (!$isNew): ?>
        <p class="facts">
          <span>Created <b><?= e(date('j M Y, H:i', strtotime((string)$saved['created_at']))) ?></b></span>
          <span>Last saved <b><?= e(time_ago($saved['updated_at'])) ?></b></span>
          <?php if ($saved['published_at']): ?><span>Published <b><?= e(date('j M Y', strtotime((string)$saved['published_at']))) ?></b></span><?php endif; ?>
          <?php if ($saved['revised_at']): ?><span>“Updated” date <b><?= e(date('j M Y', strtotime((string)$saved['revised_at']))) ?></b></span><?php endif; ?>
          <span><b><?= number_format((int)$saved['view_count']) ?></b> views</span>
          <span><b><?= number_format((int)$saved['like_count']) ?></b> likes</span>
        </p>
      <?php endif; ?>
    </div>
  </div>

  <div class="studio-foot">
    <span class="small muted">Drafts stay in the admin. A published post shows on the blog as soon as you save it.</span>
    <div class="row">
      <?php if (!$isNew): ?>
        <button class="btn danger-soft" type="submit" form="delete-form"><?= icon('trash') ?>Delete</button>
      <?php endif; ?>
      <button class="btn" type="reset"><?= $isNew ? 'Clear form' : 'Undo changes' ?></button>
      <button class="btn primary" type="submit" data-save data-label-draft="Save draft" data-label-live="<?= $isNew ? 'Publish post' : 'Update post' ?>"><?= icon('check') ?><span><?= e($saveLabel) ?></span></button>
    </div>
  </div>
</form>

<?php if (!$isNew): ?>
<form method="post" action="delete.php" id="delete-form" data-confirm="Delete &quot;<?= e($saved['title']) ?>&quot; for good? This cannot be undone.">
  <?= csrf_field() ?>
  <input type="hidden" name="id" value="<?= (int)$saved['id'] ?>">
</form>
<?php endif; ?>
<?php
page_end();
