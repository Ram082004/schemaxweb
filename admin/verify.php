<?php
/** Step 2 of signing in: the 6-digit code from the authenticator app, or a backup code. */
declare(strict_types=1);
require __DIR__ . '/inc/bootstrap.php';

if (current_admin()) {
    redirect('index.php');
}
$admin = pending_admin();
if (!$admin || !(int)$admin['totp_enabled']) {
    unset($_SESSION['pending']);
    flash('Sign in again: the code must be typed within 5 minutes of the password.', 'warn');
    redirect('login.php');
}

$id = (int)$admin['id'];
$ip = client_ip();
$error = '';

if (is_post()) {
    $code = post_str('code', 40);
    $wait = max(rl_wait('code-admin:' . $id, CODE_MAX), rl_wait('code-ip:' . $ip, CODE_MAX));

    if ($wait > 0) {
        unset($_SESSION['pending']);
        flash('Too many wrong codes. Wait ' . wait_text($wait) . ', then sign in again.', 'error');
        redirect('login.php');
    }

    $secret = open_secret($admin['totp_secret'], $id);
    if (preg_match('/^\d{3}\s?\d{3}$/', $code)) {
        if ($secret === null) {
            $error = 'The admin cannot read your authenticator key: app_key in config.php is missing or was changed. Use a backup code.';
        } elseif (($step = totp_match($secret, $code, totp_last_step($id))) !== null) {
            totp_save_step($id, $step);
            rl_clear('code-admin:' . $id);
            login_complete($admin);
        }
    } elseif (backup_code_use($admin, $code)) {
        rl_clear('code-admin:' . $id);
        $left = backup_codes_left($admin['backup_codes']) - 1;
        flash('You signed in with a backup code. ' . $left . ' backup codes are left: make new ones on the Account page if you are running low.', 'warn');
        login_complete($admin, 'signin.backup', ['left' => $left]);
    }

    if ($error === '') {
        rl_hit('code-admin:' . $id);
        rl_hit('code-ip:' . $ip);
        activity_log('signin.wrong_code', [], $admin);
        if (rl_wait('code-admin:' . $id, CODE_MAX) > 0 || rl_wait('code-ip:' . $ip, CODE_MAX) > 0) {
            activity_log('signin.locked', ['by' => 'code'], $admin);
        }
        $error = 'That code is not right. Type the newest code from your authenticator app (each code works once).';
    }
}

$secondsLeft = max(0, PENDING_LIMIT - (time() - (int)($_SESSION['pending']['at'] ?? 0)));

auth_start('Two-step login');
?>
<ol class="auth-steps" aria-label="Sign-in steps">
  <li class="done">Password</li>
  <li aria-current="step">Code</li>
</ol>
<h1>Enter your code</h1>
<p class="muted">Open your authenticator app and type the 6-digit code for <b>Schemax Admin</b>. Signing in as <b><?= e($admin['username']) ?></b>.</p>
<?php if ($error) { notice('error', $error); } ?>
<form method="post" action="verify.php" class="stack" data-busy="Checking…">
  <?= csrf_field() ?>
  <label>6-digit code
    <input name="code" class="code-input" autocomplete="one-time-code" autocapitalize="none" spellcheck="false" pattern="[0-9 ]{6,7}|[A-Za-z0-9\-]{10,11}" maxlength="11" required autofocus placeholder="000000" data-autosubmit>
  </label>
  <button class="btn primary" type="submit">Verify and sign in</button>
  <p class="small muted countdown" data-countdown="<?= $secondsLeft ?>">Type the code within 5 minutes of the password.</p>
</form>
<details class="help">
  <summary>No phone? Use a backup code</summary>
  <p>Type one of your backup codes (like <code>k7m2p-x9qa4</code>) in the box above and press the button. Each backup code works once.</p>
</details>
<p class="small"><a href="login.php">← Use a different account</a></p>
<?php
auth_end();
