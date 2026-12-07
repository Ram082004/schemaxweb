<?php
/** Step 1 of signing in: username and password. Step 2 (the authenticator code) is verify.php. */
declare(strict_types=1);
require __DIR__ . '/inc/bootstrap.php';

if (current_admin()) {
    redirect('index.php');
}
if (admin_count() === 0) {
    redirect('setup.php');
}

$error = '';
$username = '';
$ip = client_ip();

if (is_post()) {
    $username = post_str('username', 50);
    $password = (string)($_POST['password'] ?? '');
    $userKey = 'login-user:' . mb_strtolower($username);
    $wait = max(rl_wait('login-ip:' . $ip, LOGIN_MAX_PER_IP), rl_wait($userKey, LOGIN_MAX_PER_USER));

    if ($wait > 0) {
        $error = 'Too many wrong tries. Wait ' . wait_text($wait) . ' and try again.';
    } elseif ($username === '' || $password === '') {
        $error = 'Enter your username and password.';
    } else {
        $admin = admin_by_username($username);
        $ok = password_verify($password, $admin['password'] ?? DUMMY_HASH);
        if (!$admin || !$ok) {
            rl_hit('login-ip:' . $ip);
            rl_hit($userKey);
            // The typed username is not logged when no admin has it (it may be a password typed in the wrong box).
            activity_log($admin ? 'signin.wrong_password' : 'signin.unknown_user', [], $admin);
            if (rl_wait('login-ip:' . $ip, LOGIN_MAX_PER_IP) > 0 || rl_wait($userKey, LOGIN_MAX_PER_USER) > 0) {
                activity_log('signin.locked', ['by' => 'password'], $admin);
            }
            $error = 'Wrong username or password.';
        } elseif (temp_password_state($admin) === 'expired') {
            activity_log('signin.temp_expired', [], $admin);
            $error = 'This temporary password has expired (it works for ' . TEMP_PW_DAYS . ' days). Ask another admin to reset your password.';
        } else {
            rl_clear($userKey);
            $temp = temp_password_state($admin) !== '';
            if (password_needs_rehash($admin['password'], PASSWORD_DEFAULT)) {
                $admin['password'] = password_hash($password, PASSWORD_DEFAULT);
                db()->prepare('UPDATE admin SET password = ? WHERE id = ?')->execute([$admin['password'], $admin['id']]);
                if ($temp) {
                    temp_password_set($admin, $admin['password']); // the same temporary password, new hash
                }
            }
            if ((int)$admin['totp_enabled']) {
                login_pending($admin);
                redirect('verify.php');
            }
            login_complete($admin, 'signin.nocode'); // two-step login is then set up on the Account page
        }
    }
}

auth_start('Sign in');
?>
<div class="auth-badge" aria-hidden="true"><?= icon('chip') ?></div>
<p class="eyebrow"><?= e(ADMIN_NAME) ?></p>
<h1>Welcome back</h1>
<p class="muted">Sign in with your admin username and password. Next you type the code from your authenticator app.</p>
<?php if ($error) { notice('error', $error); } ?>
<form method="post" action="login.php" class="stack auth-form" data-busy="Checking…">
  <?= csrf_field() ?>
  <label>Username
    <span class="field-ico"><?= icon('user') ?><input name="username" value="<?= e($username) ?>" autocomplete="username" autocapitalize="none" spellcheck="false" required maxlength="50" placeholder="Your username"<?= $username === '' ? ' autofocus' : '' ?>></span>
  </label>
  <label>Password
    <span class="field-ico"><?= icon('lock') ?><input type="password" name="password" autocomplete="current-password" required maxlength="200" placeholder="Your password"<?= $username !== '' ? ' autofocus' : '' ?>></span>
  </label>
  <button class="btn primary" type="submit">Continue <?= icon('arrow') ?></button>
</form>
<ul class="auth-trust">
  <li><?= icon('shield') ?>Two-step login</li>
  <li><?= icon('lock') ?>Encrypted session</li>
  <li><?= icon('clock') ?>Signs out when idle</li>
</ul>
<?php
auth_end();
