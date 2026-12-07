<?php
/** Account: two-step login (authenticator app + backup codes) and password. */
declare(strict_types=1);
require __DIR__ . '/inc/bootstrap.php';

$admin = require_admin(true);
$id = (int)$admin['id'];
$on = (bool)(int)$admin['totp_enabled'];
$temp = temp_password_state($admin) !== '';
$errors = [];

/** The current authenticator code, or a backup code. Wrong tries count towards the limit. */
function second_factor_ok(array $admin, string $code): bool
{
    $id = (int)$admin['id'];
    if (preg_match('/^\d{3}\s?\d{3}$/', $code)) {
        $secret = open_secret($admin['totp_secret'], $id);
        $step = $secret === null ? null : totp_match($secret, $code, totp_last_step($id));
        if ($step !== null) {
            totp_save_step($id, $step);
            return true;
        }
    } elseif ($code !== '' && backup_code_use($admin, $code)) {
        return true;
    }
    rl_hit('code-admin:' . $id);
    activity_log('account.wrong_code', [], $admin);
    return false;
}

if (is_post()) {
    $action = post_str('action', 30);
    $wait = rl_wait('code-admin:' . $id, CODE_MAX);

    if (in_array($action, ['confirm_2fa', 'new_codes', 'reset_2fa'], true) && $wait > 0) {
        $errors[] = 'Too many wrong codes. Wait ' . wait_text($wait) . ' and try again.';
    } elseif ($action === 'start_2fa' && !$on && app_key() !== null) {
        $_SESSION['new_totp'] = ['secret' => totp_new_secret(), 'at' => time()];
        redirect('account.php#two-step');
    } elseif ($action === 'cancel_2fa') {
        unset($_SESSION['new_totp']);
        redirect('account.php#two-step');
    } elseif ($action === 'confirm_2fa' && !$on) {
        $pending = $_SESSION['new_totp'] ?? null;
        if (!is_array($pending) || time() - (int)$pending['at'] > 1800) {
            unset($_SESSION['new_totp']);
            $errors[] = 'The setup took longer than 30 minutes. Start again.';
        } elseif (app_key() === null) {
            $errors[] = 'config.php has no valid app_key. Add it, then try again.';
        } else {
            $step = totp_match(b32_decode($pending['secret']), post_str('code', 20), totp_last_step($id));
            if ($step === null) {
                rl_hit('code-admin:' . $id);
                activity_log('account.wrong_code', [], $admin);
                $errors[] = 'That code is not right. Check that the phone\'s clock is set automatically, then type the newest code.';
            } else {
                $codes = backup_codes_new();
                db()->prepare('UPDATE admin SET totp_secret = ?, totp_enabled = 1, backup_codes = ? WHERE id = ?')
                    ->execute([seal_secret($pending['secret'], $id), backup_codes_hash($codes), $id]);
                totp_save_step($id, $step);
                rl_clear('code-admin:' . $id);
                unset($_SESSION['new_totp']);
                $_SESSION['show_codes'] = $codes;
                activity_log('account.2fa_on', [], $admin);
                flash('Two-step login is on. From now on, signing in asks for a code from your app.');
                redirect('account.php#two-step');
            }
        }
    } elseif ($action === 'new_codes' && $on) {
        if (!second_factor_ok($admin, post_str('code', 20))) {
            $errors[] = 'That code is not right.';
        } else {
            $codes = backup_codes_new();
            db()->prepare('UPDATE admin SET backup_codes = ? WHERE id = ?')->execute([backup_codes_hash($codes), $id]);
            $_SESSION['show_codes'] = $codes;
            activity_log('account.codes', [], $admin);
            flash('New backup codes made. The old ones no longer work.');
            redirect('account.php#two-step');
        }
    } elseif ($action === 'reset_2fa' && $on) {
        if (!password_verify((string)($_POST['password'] ?? ''), $admin['password'])) {
            rl_hit('code-admin:' . $id);
            activity_log('account.wrong_password', [], $admin);
            $errors[] = 'The password is not right.';
        } elseif (!second_factor_ok($admin, post_str('code', 20))) {
            $errors[] = 'That code is not right.';
        } else {
            db()->prepare('UPDATE admin SET totp_secret = NULL, totp_enabled = 0, backup_codes = NULL WHERE id = ?')->execute([$id]);
            activity_log('account.2fa_off', [], $admin);
            flash(two_step_required()
                ? 'The old phone is removed. Set up two-step login on the new phone now.'
                : 'Two-step login is off.', 'warn');
            redirect('account.php#two-step');
        }
    } elseif ($action === 'password') {
        $current = (string)($_POST['current'] ?? '');
        $new = (string)($_POST['new'] ?? '');
        if (rl_wait('pw-admin:' . $id, CODE_MAX) > 0) {
            $errors[] = 'Too many wrong passwords. Wait 15 minutes and try again.';
        } elseif (!password_verify($current, $admin['password'])) {
            rl_hit('pw-admin:' . $id);
            activity_log('account.wrong_password', [], $admin);
            $errors[] = 'Your current password is not right.';
        } else {
            $errors = password_problems($new, (string)($_POST['new2'] ?? ''), $admin['username']);
            if ($new === $current) {
                $errors[] = 'The new password must be different.';
            }
            if (!$errors) {
                $hash = password_hash($new, PASSWORD_DEFAULT);
                db()->prepare('UPDATE admin SET password = ? WHERE id = ?')->execute([$hash, $id]);
                // This session stays signed in; every other session is signed out.
                $_SESSION['pwfp'] = pw_fingerprint(['password' => $hash]);
                session_regenerate_id(true);
                if ($temp) {
                    temp_password_clear($id);
                }
                activity_log('account.password', $temp ? ['first' => true] : [], $admin);
                flash($temp
                    ? 'Your own password is saved.' . (two_step_required() && !$on ? ' Now set up two-step login below.' : '')
                    : 'Password changed. Any other signed-in browser was signed out.');
                redirect($temp && !$on ? 'account.php#two-step' : 'account.php');
            }
        }
    }
}

$pending = $_SESSION['new_totp'] ?? null;
$showCodes = $_SESSION['show_codes'] ?? null;
unset($_SESSION['show_codes']);

page_start('Account', $admin, 'account');
$name = $admin['name'] ?: $admin['username'];
$codesLeft = $on ? backup_codes_left($admin['backup_codes']) : 0;
page_title('Settings', 'Account', 'Your sign-in details, password and two-step login.');
form_errors($errors);
?>
<?php if ($temp): ?>
<div class="status-strip off temp-strip">
  <?= icon('key') ?>
  <div><b>Choose your own password</b><span>You signed in with a temporary password from another admin. Type it as the current password below, then choose your own.<?= two_step_required() && !$on ? ' After that, set up two-step login: the rest of the admin opens once both are done.' : '' ?></span></div>
</div>
<?php endif; ?>
<section class="acct-hero">
  <div class="acct-id">
    <span class="avatar" aria-hidden="true"><?= e(mb_strtoupper(mb_substr($name, 0, 1))) ?></span>
    <div>
      <h2><?= e($name) ?></h2>
      <p><?= e(ADMIN_NAME) ?> · <span class="mono">@<?= e($admin['username']) ?></span></p>
    </div>
  </div>
  <dl class="acct-facts">
    <div><dt><?= icon('shield') ?>Two-step login</dt><dd class="<?= $on ? 'is-on' : 'is-off' ?>"><?= $on ? 'On' : 'Off' ?></dd></div>
    <div><dt><?= icon('key') ?>Backup codes</dt><dd><?= $on ? $codesLeft . ' of 8' : '—' ?></dd></div>
    <div><dt><?= icon('user') ?>Admin since</dt><dd><?= e(date('j M Y', strtotime((string)$admin['created_at']))) ?></dd></div>
    <div><dt><?= icon('clock') ?>Signed out after</dt><dd>1 h idle · 12 h max</dd></div>
  </dl>
</section>

<div class="acct">
  <section class="card acct-card">
    <div class="card-head"><h2><span class="h-ico"><?= icon('key') ?></span>Change password</h2></div>
    <p class="card-lead"><?= $temp ? 'Current password: the temporary one you were given. ' : '' ?>Use at least 12 characters. Changing it signs out every other browser.</p>
    <form method="post" action="account.php" class="stack acct-form">
      <?= csrf_field() ?><input type="hidden" name="action" value="password">
      <input type="text" name="username" value="<?= e($admin['username']) ?>" autocomplete="username" hidden>
      <label><?= $temp ? 'Temporary password' : 'Current password' ?> <input type="password" name="current" required autocomplete="current-password" placeholder="<?= $temp ? 'The password you were given' : 'Your current password' ?>"<?= $temp ? ' autofocus' : '' ?>></label>
      <div class="g2">
        <label>New password <input type="password" name="new" required minlength="12" maxlength="64" autocomplete="new-password" placeholder="12 characters or more"></label>
        <label>New password again <input type="password" name="new2" required minlength="12" maxlength="64" autocomplete="new-password" placeholder="Type it again"></label>
      </div>
      <div class="acct-foot"><button class="btn primary" type="submit"><?= icon('check') ?>Change password</button></div>
    </form>
  </section>

  <section class="card acct-card" id="two-step">
    <div class="card-head">
      <h2><span class="h-ico"><?= icon('shield') ?></span>Two-step login</h2>
      <span class="pill <?= $on ? 'live' : 'draft' ?>"><?= icon($on ? 'check-circle' : 'clock') ?><?= $on ? 'On' : 'Off' ?></span>
    </div>

    <?php if (is_array($showCodes)): ?>
      <div class="codes-box">
        <p><b>Your backup codes.</b> Save them now (print them, or keep them in a password manager). Each works once if you lose your phone. They are shown only this time.</p>
        <ol class="codes" id="backup-codes"><?php foreach ($showCodes as $c): ?><li><code><?= e($c) ?></code></li><?php endforeach; ?></ol>
        <p class="row" style="margin:0"><button type="button" class="btn small" data-copy="#backup-codes"><?= icon('copy') ?>Copy</button>
        <button type="button" class="btn small" data-download="#backup-codes" data-filename="schemax-admin-backup-codes.txt"><?= icon('download') ?>Download .txt</button></p>
      </div>
    <?php endif; ?>

    <?php if ($on): ?>
      <div class="status-strip">
        <?= icon('phone') ?>
        <div><b>Your phone is linked</b><span>Signing in asks for a 6-digit code from your authenticator app.</span>
          <span class="meter-codes" title="<?= $codesLeft ?> of 8 backup codes left" aria-label="<?= $codesLeft ?> of 8 backup codes left"><?php for ($i = 0; $i < 8; $i++): ?><i class="<?= $i < $codesLeft ? 'on' : '' ?>"></i><?php endfor; ?></span>
        </div>
      </div>
      <div class="acts">
        <details class="act"<?= $codesLeft <= 2 ? ' open' : '' ?>>
          <summary><span class="h-ico"><?= icon('key') ?></span><span>New backup codes<small><?= $codesLeft ?> of 8 left. Makes 8 new codes; the old ones stop working.</small></span></summary>
          <form method="post" action="account.php#two-step" class="inline-form">
            <?= csrf_field() ?><input type="hidden" name="action" value="new_codes">
            <label>Code from your app <input name="code" required maxlength="11" autocomplete="one-time-code" inputmode="numeric" placeholder="123456"></label>
            <button class="btn" type="submit">Make new codes</button>
          </form>
        </details>
        <details class="act danger">
          <summary><span class="h-ico"><?= icon('phone') ?></span><span><?= two_step_required() ? 'Move to a new phone' : 'Turn off two-step login' ?><small><?= two_step_required() ? 'Removes the current phone, then you scan a new QR code.' : 'Signing in will ask only for the password.' ?></small></span></summary>
          <form method="post" action="account.php#two-step" class="stack" data-confirm="Remove this phone from two-step login?">
            <?= csrf_field() ?><input type="hidden" name="action" value="reset_2fa">
            <div class="g2">
              <label>Password <input type="password" name="password" required autocomplete="current-password"></label>
              <label>Code from your app (or a backup code) <input name="code" required maxlength="11" autocomplete="one-time-code"></label>
            </div>
            <button class="btn danger" type="submit">Remove phone</button>
          </form>
        </details>
      </div>

    <?php elseif (app_key() === null): ?>
      <div class="flash error" style="margin:0">
        <p><b>config.php needs an app_key first.</b> It encrypts the authenticator key in the database. Add this line to config.php (keep it secret, and never change it later):</p>
        <pre class="copy">'app_key' => '<?= e(base64_encode(random_bytes(32))) ?>',</pre>
        <p>Then reload this page.</p>
      </div>

    <?php elseif (is_array($pending)): ?>
      <div class="setup-grid">
        <div class="qr" data-otpauth="<?= e(totp_uri($pending['secret'], $admin['username'])) ?>" role="img" aria-label="QR code for the authenticator app"></div>
        <ol class="steps">
          <li>Install an authenticator app on your phone: Google Authenticator, Microsoft Authenticator, Authy or 2FAS.</li>
          <li>In the app, tap <b>+</b> and scan the QR code.
            <details class="help"><summary>Can't scan? Type the key instead</summary>
              <p>Account: <b><?= e(TOTP_ISSUER) ?></b>, key:</p>
              <pre class="copy key"><?= e(trim(chunk_split($pending['secret'], 4, ' '))) ?></pre>
              <p class="small muted">Time-based, 6 digits.</p>
            </details>
          </li>
          <li>Type the 6-digit code the app shows:
            <form method="post" action="account.php#two-step" class="row" style="margin-top:.5rem">
              <?= csrf_field() ?><input type="hidden" name="action" value="confirm_2fa">
              <input name="code" class="code-input" inputmode="numeric" pattern="[0-9 ]{6,7}" maxlength="7" required autocomplete="one-time-code" placeholder="123456" aria-label="6-digit code">
              <button class="btn primary" type="submit">Turn on</button>
            </form>
          </li>
        </ol>
      </div>
      <form method="post" action="account.php#two-step" style="margin-top:1rem">
        <?= csrf_field() ?><input type="hidden" name="action" value="cancel_2fa">
        <button class="btn small cancel" type="submit">Cancel</button>
      </form>

    <?php else: ?>
      <div class="status-strip off">
        <?= icon('alert') ?>
        <div><b>Not set up yet</b><span>After the password, signing in asks for a code from an app on your phone, so a leaked password alone cannot open the admin.<?= two_step_required() ? ' It is required: the posts open once it is on.' : '' ?></span></div>
      </div>
      <form method="post" action="account.php#two-step" style="margin-top:1rem">
        <?= csrf_field() ?><input type="hidden" name="action" value="start_2fa">
        <button class="btn primary" type="submit"><?= icon('shield') ?>Set up two-step login</button>
      </form>
    <?php endif; ?>
  </section>
</div>
<?php
page_end();
