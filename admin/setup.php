<?php
/**
 * Creates the first admin. Works only while the admin table is empty AND config.php has a
 * setup_key, which must be typed here. Afterwards this page is closed for good.
 */
declare(strict_types=1);
require __DIR__ . '/inc/bootstrap.php';

if (admin_count() > 0) {
    redirect('login.php');
}

$setupKey = (string)config('setup_key', '');
$errors = [];
$form = ['username' => '', 'name' => ''];
$ip = client_ip();

if ($setupKey !== '' && is_post()) {
    $form['username'] = post_str('username', 50);
    $form['name'] = post_str('name', 20);
    $password = (string)($_POST['password'] ?? '');
    $wait = rl_wait('setup-ip:' . $ip, LOGIN_MAX_PER_IP);

    if ($wait > 0) {
        $errors[] = 'Too many wrong setup keys. Wait ' . wait_text($wait) . '.';
    } elseif (!hash_equals($setupKey, (string)($_POST['setup_key'] ?? ''))) {
        rl_hit('setup-ip:' . $ip);
        $errors[] = 'The setup key is not the one in config.php.';
    } else {
        if (!preg_match('/^[A-Za-z0-9._-]{3,50}$/', $form['username'])) {
            $errors[] = 'Username: 3–50 letters, digits, dots, hyphens or underscores.';
        }
        $errors = array_merge($errors, password_problems($password, (string)($_POST['password2'] ?? ''), $form['username']));
        if (!$errors) {
            db()->prepare('INSERT INTO admin (username, password, name) VALUES (?, ?, ?)')
                ->execute([$form['username'], password_hash($password, PASSWORD_DEFAULT), $form['name'] !== '' ? $form['name'] : null]);
            $first = ['id' => (int)db()->lastInsertId(), 'username' => $form['username'], 'name' => $form['name']];
            admin_meta_update($first['id'], fn () => ['user' => $first['username']]); // a clean start
            activity_log('admin.first', ['user' => $first['username']], $first);
            flash('Admin created. Sign in, then set up two-step login. Now remove setup_key from config.php.');
            redirect('login.php');
        }
    }
}

auth_start('First admin');
?>
<p class="eyebrow">First-time setup</p>
<h1>Create the first admin</h1>
  <?php if ($setupKey === ''): ?>
    <p>Setup is off. To create the first admin, add a setup key to <code>config.php</code> (any long random text), for example:</p>
    <pre class="copy">'setup_key' => '<?= e(bin2hex(random_bytes(16))) ?>',</pre>
    <p class="muted">Then reload this page. Remove the line again once the admin exists.</p>
  <?php else: ?>
    <p class="muted">This page works only once, while no admin exists.</p>
    <?php form_errors($errors); ?>
    <form method="post" action="setup.php" class="stack">
      <?= csrf_field() ?>
      <label>Setup key (from config.php)
        <input type="password" name="setup_key" required autocomplete="off">
      </label>
      <label>Username
        <input name="username" value="<?= e($form['username']) ?>" required maxlength="50" autocomplete="username" autocapitalize="none" spellcheck="false">
      </label>
      <label>Your name <span class="muted">(optional, up to 20 letters)</span>
        <input name="name" value="<?= e($form['name']) ?>" maxlength="20">
      </label>
      <label>Password <span class="muted">(at least 12 characters)</span>
        <input type="password" name="password" required minlength="12" maxlength="64" autocomplete="new-password">
      </label>
      <label>Password again
        <input type="password" name="password2" required minlength="12" maxlength="64" autocomplete="new-password">
      </label>
      <button class="btn primary" type="submit">Create admin</button>
    </form>
  <?php endif; ?>
<?php
auth_end();
