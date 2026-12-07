<?php
/**
 * Admin users: everyone who can sign in to this admin. Adding, editing, resetting a password or
 * two-step login, and deleting each ask for your own authenticator code (a right code is trusted
 * for 10 minutes). A new admin gets a temporary password, shown once; at the first sign-in they choose
 * their own password and set up two-step login. Every change goes to the activity log.
 */
declare(strict_types=1);
require __DIR__ . '/inc/bootstrap.php';

$me = require_admin();
$meId = (int)$me['id'];
$canManage = (bool)(int)$me['totp_enabled']; // only an admin with two-step login on may change admins
$errors = [];
$reopen = null; // [drawer id, field values]: the drawer to show again when its form had a problem

const ADMIN_DRAWERS = ['add' => 'dlg-add', 'edit' => 'dlg-edit', 'password' => 'dlg-password', 'twofa' => 'dlg-twofa', 'delete' => 'dlg-delete'];

/** "Name (@username)" or "@username". */
function admin_label(array $a): string
{
    return trim((string)($a['name'] ?? '')) !== '' ? $a['name'] . ' (@' . $a['username'] . ')' : '@' . $a['username'];
}

if (is_post()) {
    $action = post_str('action', 20);
    $drawer = ADMIN_DRAWERS[$action] ?? null;
    $form = ['id' => (int)($_POST['id'] ?? 0), 'name' => post_str('name', 40), 'username' => post_str('username', 60)];
    $target = $action !== 'add' ? admin_by_id($form['id']) : null;
    $isMe = $target && (int)$target['id'] === $meId;

    if (!$canManage) {
        $errors[] = 'Turn on two-step login on your Account page before you add or change admins.';
    } elseif ($drawer === null) {
        $errors[] = 'Unknown action.';
    } elseif ($action !== 'add' && !$target) {
        flash('That admin no longer exists (another admin may have deleted it).', 'warn');
        redirect('admins.php');
    } else {
        // The rules first, so a code is not used up on a change that cannot be made.
        if ($action === 'add' || $action === 'edit') {
            $errors = admin_form_problems($form['username'], $form['name'], $action === 'edit' ? (int)$target['id'] : 0);
            if (!$errors && $action === 'edit' && $form['username'] === $target['username'] && $form['name'] === (string)$target['name']) {
                $errors[] = 'Nothing was changed.';
            }
        } elseif ($isMe) {
            $errors[] = [
                'password' => 'Change your own password on the Account page.',
                'twofa'    => 'Manage your own two-step login on the Account page.',
                'delete'   => 'You cannot delete yourself. Another admin can.',
            ][$action];
        } elseif ($action === 'twofa' && !(int)$target['totp_enabled']) {
            $errors[] = admin_label($target) . ' has not set up two-step login, so there is nothing to reset.';
        } elseif ($action === 'delete' && admin_count() <= 1) {
            $errors[] = 'The last admin cannot be deleted.';
        }
        if (!$errors && ($problem = stepup_check($me, post_str('code', 20))) !== null) {
            $errors[] = $problem;
        }

        if (!$errors) {
            try {
                if ($action === 'add') {
                    $pw = temp_password_new($form['username']);
                    $hash = password_hash($pw, PASSWORD_DEFAULT);
                    db()->prepare('INSERT INTO admin (username, password, name) VALUES (?, ?, ?)')
                        ->execute([$form['username'], $hash, $form['name'] !== '' ? $form['name'] : null]);
                    $new = ['id' => (int)db()->lastInsertId(), 'username' => $form['username'], 'name' => $form['name']];
                    temp_password_set($new, $hash, true);
                    activity_log('admin.create', ['user' => $new['username'], 'name' => $new['name'], 'target' => $new['id']], $me);
                    $_SESSION['handover'] = ['what' => 'new', 'id' => $new['id'], 'username' => $new['username'], 'name' => $new['name'], 'pw' => $pw];
                    redirect('admins.php');
                }
                $tid = (int)$target['id'];
                if ($action === 'edit') {
                    $changes = [];
                    if ($form['name'] !== (string)$target['name']) {
                        $changes['name'] = [(string)$target['name'], $form['name']];
                    }
                    if ($form['username'] !== $target['username']) {
                        $changes['username'] = [$target['username'], $form['username']];
                    }
                    db()->prepare('UPDATE admin SET username = ?, name = ? WHERE id = ?')
                        ->execute([$form['username'], $form['name'] !== '' ? $form['name'] : null, $tid]);
                    admin_meta_update($tid, fn (array $m) => ['user' => $form['username']] + $m);
                    activity_log('admin.edit', ['user' => $form['username'], 'target' => $tid, 'changes' => $changes], $me);
                    flash('Saved.' . (isset($changes['username'])
                        ? ($isMe ? ' You now sign in as "' . $form['username'] . '".' : ' They now sign in as "' . $form['username'] . '".') . ' The authenticator app keeps working.'
                        : ''));
                } elseif ($action === 'password') {
                    $pw = temp_password_new($target['username']);
                    $hash = password_hash($pw, PASSWORD_DEFAULT);
                    db()->prepare('UPDATE admin SET password = ? WHERE id = ?')->execute([$hash, $tid]);
                    temp_password_set($target, $hash);
                    rl_clear('pw-admin:' . $tid);
                    rl_clear('login-user:' . mb_strtolower($target['username']));
                    activity_log('admin.password', ['user' => $target['username'], 'target' => $tid], $me);
                    $_SESSION['handover'] = ['what' => 'reset', 'id' => $tid, 'username' => $target['username'], 'name' => (string)$target['name'], 'pw' => $pw];
                } elseif ($action === 'twofa') {
                    db()->prepare('UPDATE admin SET totp_secret = NULL, totp_enabled = 0, backup_codes = NULL WHERE id = ?')->execute([$tid]);
                    admin_sign_out_everywhere($tid);
                    rl_clear('code-admin:' . $tid);
                    activity_log('admin.2fa_reset', ['user' => $target['username'], 'target' => $tid], $me);
                    flash('Two-step login of ' . admin_label($target) . ' is reset and they are signed out everywhere. '
                        . 'At the next sign-in (with their password) they set up two-step login on the new phone.');
                } elseif ($action === 'delete') {
                    db()->prepare('DELETE FROM admin WHERE id = ?')->execute([$tid]);
                    admin_meta_update($tid, fn () => null);
                    @unlink(data_dir() . '/totp-' . $tid . '.txt');
                    activity_log('admin.delete', ['user' => $target['username'], 'name' => (string)$target['name'], 'target' => $tid], $me);
                    flash('Deleted ' . admin_label($target) . '. They can no longer sign in. Their posts stay, and the activity log keeps what they did.');
                }
                redirect('admins.php');
            } catch (PDOException $e) {
                error_log('admin users: ' . $e->getMessage());
                $errors[] = $e->getCode() === '23000'
                    ? 'The username "' . $form['username'] . '" is already used by another admin.'
                    : 'The change could not be saved. Try again.';
            }
        }
    }

    if ($errors && $drawer) {
        $reopen = [$drawer, [
            'id'       => $form['id'],
            'name'     => $form['name'],
            'username' => $form['username'] !== '' ? $form['username'] : (string)($target['username'] ?? ''),
            'label'    => $target ? admin_label($target) : '',
        ]];
    }
}

$handover = $_SESSION['handover'] ?? null;
unset($_SESSION['handover']);

$rows = db()->query('SELECT id, username, password, name, totp_enabled, backup_codes, created_at FROM admin ORDER BY id')->fetchAll();
usort($rows, fn ($a, $b) => ((int)$b['id'] === $meId) <=> ((int)$a['id'] === $meId) ?: (int)$a['id'] <=> (int)$b['id']);
$meta = admin_meta_all();
$withTwoStep = count(array_filter($rows, fn ($a) => (int)$a['totp_enabled']));
$waiting = count(array_filter($rows, fn ($a) => temp_password_state($a) !== ''));
$stepLeft = stepup_left();

/** The code box at the bottom of every drawer (or a note when a right code was typed in the last 10 minutes). */
function stepup_block(int $left): string
{
    if ($left > 0) {
        return '<div class="stepup is-ok">' . icon('check-circle') . '<p><b>Your code is confirmed</b>'
            . '<span>No code needed for ' . (int)ceil($left / 60) . ' more minute' . ($left > 60 ? 's' : '') . '.</span></p></div>';
    }
    return '<label class="stepup">' . icon('shield') . '<p><b>Your authenticator code</b>'
        . '<span>The 6-digit code from the app on your phone. It confirms that this change is really you.</span></p>'
        . '<input name="code" class="code-input" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9 ]{6,7}" maxlength="7" required placeholder="000000" aria-label="Your 6-digit authenticator code"></label>';
}

/** Opens a side drawer: its head, the problems of its last try, and the start of its form. */
function drawer_start(string $id, string $action, string $icon, string $title, string $lead, ?array $reopen, array $errors, string $tone = ''): void
{
    $again = $reopen && $reopen[0] === $id;
    ?>
<dialog class="drawer<?= $tone ? ' ' . $tone : '' ?>" id="<?= $id ?>" aria-labelledby="<?= $id ?>-h"<?= $again ? ' data-autoopen data-fill="' . e(json_encode($reopen[1])) . '"' : '' ?>>
  <form method="post" action="admins.php" class="drawer-form" data-busy="Saving…">
    <?= csrf_field() ?><input type="hidden" name="action" value="<?= $action ?>"><input type="hidden" name="id" value="0">
    <header class="drawer-head">
      <span class="drawer-ico" aria-hidden="true"><?= icon($icon) ?></span>
      <div><h2 id="<?= $id ?>-h"><?= e($title) ?></h2><p><?= $lead ?></p></div>
      <button type="button" class="icon-btn drawer-x" data-close aria-label="Close"><?= icon('x') ?></button>
    </header>
    <div class="drawer-body">
      <?php if ($again && $errors): ?>
        <div class="drawer-error" role="alert"><?= icon('alert') ?><ul><?php foreach ($errors as $msg): ?><li><?= e($msg) ?></li><?php endforeach; ?></ul></div>
      <?php endif; ?>
<?php
}

function drawer_end(string $submit, string $submitIcon, int $stepLeft, string $tone = 'primary'): void
{
    ?>
      <?= stepup_block($stepLeft) ?>
    </div>
    <footer class="drawer-foot">
      <button type="button" class="btn cancel" data-close>Cancel</button>
      <button type="submit" class="btn <?= $tone ?>"><?= icon($submitIcon) ?><?= e($submit) ?></button>
    </footer>
  </form>
</dialog>
<?php
}

page_start('Admin users', $me, 'admins');
$addBtn = '<button type="button" class="btn primary" data-open="#dlg-add"' . ($canManage ? '' : ' disabled') . '>' . icon('user-plus') . 'Add admin</button>';
page_title('Settings', 'Admin users', 'Everyone who can sign in to this admin. Each change asks for the code from your authenticator app.', $addBtn);
if ($errors && !$reopen) {
    form_errors($errors);
}
?>

<?php if (is_array($handover)):
    $loginUrl = (is_https() ? 'https://' : 'http://') . ($_SERVER['HTTP_HOST'] ?? 'localhost') . ADMIN_URL . 'login.php';
    $who = $handover['name'] !== '' ? $handover['name'] : '@' . $handover['username'];
    $all = "Sign-in page: $loginUrl\nUsername: {$handover['username']}\nTemporary password: {$handover['pw']}"; ?>
<section class="handover" aria-labelledby="handover-h">
  <span class="handover-ico" aria-hidden="true"><?= icon('key') ?></span>
  <div class="handover-body">
    <p class="eyebrow">Shown only this once</p>
    <h2 id="handover-h"><?= $handover['what'] === 'new' ? 'Admin added. Send these to ' . e($who) : 'New temporary password for ' . e($who) ?></h2>
    <p>Send them in a private message, not in a group. The temporary password works for <?= TEMP_PW_DAYS ?> days. At the first sign-in, <?= e($who) ?> chooses their own password and sets up two-step login.<?= $handover['what'] === 'reset' ? ' They are signed out everywhere until then.' : '' ?></p>
    <dl class="handover-list">
      <div><dt>Sign-in page</dt><dd><code><?= e($loginUrl) ?></code></dd></div>
      <div><dt>Username</dt><dd><code><?= e($handover['username']) ?></code></dd></div>
      <div><dt>Temporary password</dt><dd><code class="handover-pw"><?= e($handover['pw']) ?></code></dd></div>
    </dl>
    <div class="row">
      <button type="button" class="btn primary small" data-copy-text="<?= e($all) ?>"><?= icon('copy') ?>Copy all three</button>
      <button type="button" class="btn small" data-copy-text="<?= e($handover['pw']) ?>"><?= icon('key') ?>Copy password only</button>
      <a class="btn small ghost" href="admins.php">Done, hide it</a>
    </div>
  </div>
</section>
<?php endif; ?>

<?php if (!$canManage): ?>
<div class="status-strip off team-lock">
  <?= icon('lock') ?>
  <div><b>Two-step login is off for you</b><span>Admins can be added or changed only by an admin with two-step login on, because every change is confirmed with a code from the app. <a href="account.php#two-step">Set it up on your Account page.</a></span></div>
</div>
<?php endif; ?>

<div class="team-sum">
  <div><span class="team-num"><?= count($rows) ?></span><span>admin<?= count($rows) === 1 ? '' : 's' ?></span></div>
  <div><span class="team-num"><?= $withTwoStep ?></span><span>with two-step login</span></div>
  <div><span class="team-num"><?= $waiting ?></span><span>waiting for a first sign-in</span></div>
  <div class="team-step<?= $stepLeft > 0 ? ' is-ok' : '' ?>"><?= icon($stepLeft > 0 ? 'check-circle' : 'shield') ?>
    <span><?= $stepLeft > 0 ? 'Code confirmed · ' . (int)ceil($stepLeft / 60) . ' min left' : 'Changes ask for your code' ?></span></div>
</div>

<div class="people">
<?php foreach ($rows as $a):
    $aid = (int)$a['id'];
    $isMe = $aid === $meId;
    $m = is_array($meta[(string)$aid] ?? null) ? $meta[(string)$aid] : [];
    $name = trim((string)$a['name']) !== '' ? (string)$a['name'] : (string)$a['username'];
    $on = (bool)(int)$a['totp_enabled'];
    $codes = $on ? backup_codes_left($a['backup_codes']) : 0;
    $temp = temp_password_state($a);
    $last = is_array($m['last'] ?? null) ? $m['last'] : null;
    $fill = e(json_encode(['id' => $aid, 'name' => (string)$a['name'], 'username' => $a['username'], 'label' => admin_label($a)]));
    $off = $canManage ? '' : ' disabled';
    ?>
  <article class="person tone-<?= ($aid - 1) % 6 ?><?= $isMe ? ' is-me' : '' ?>" id="admin-<?= $aid ?>">
    <header class="person-top">
      <span class="person-av" aria-hidden="true"><?= e(mb_strtoupper(mb_substr($name, 0, 1))) ?></span>
      <div class="person-id">
        <h2><?= e($name) ?><?php if ($isMe): ?> <span class="chip">You</span><?php endif; ?></h2>
        <p class="at">@<?= e($a['username']) ?></p>
      </div>
      <a class="person-log" href="activity.php?who=a<?= $aid ?>" title="What <?= e($name) ?> did in the admin"><?= icon('activity') ?>Activity</a>
    </header>
    <div class="person-tags">
      <span class="pill <?= $on ? 'live' : 'draft' ?>"><?= icon($on ? 'shield' : 'alert') ?><?= $on ? 'Two-step on' : 'Two-step off' ?></span>
      <?php if ($temp === 'active'): ?><span class="pill draft"><?= icon('key') ?>Temporary password · <?= temp_password_days_left($m) ?> d left</span>
      <?php elseif ($temp === 'expired'): ?><span class="pill bad"><?= icon('clock') ?>Temporary password expired</span><?php endif; ?>
    </div>
    <dl class="person-facts">
      <div><dt><?= icon('key') ?>Backup codes</dt><dd><?php if ($on): ?><span class="meter-codes" aria-hidden="true"><?php for ($i = 0; $i < 8; $i++): ?><i class="<?= $i < $codes ? 'on' : '' ?>"></i><?php endfor; ?></span><?= $codes ?> of 8<?php else: ?>—<?php endif; ?></dd></div>
      <div><dt><?= icon('login') ?>Last sign-in</dt><dd><?php if ($last): ?><span title="<?= e(date('j M Y, H:i', (int)$last['t'])) ?>"><?= e(time_ago(date('Y-m-d H:i:s', (int)$last['t']))) ?></span><?php else: ?><span class="muted">Not yet</span><?php endif; ?></dd></div>
      <?php if ($last): ?><div><dt><?= icon('monitor') ?>Device</dt><dd><?= e((string)$last['ua']) ?> <span class="muted mono">· <?= e((string)$last['ip']) ?></span></dd></div><?php endif; ?>
      <div><dt><?= icon('user') ?>Admin since</dt><dd><?= e(date('j M Y', (int)strtotime((string)$a['created_at']))) ?></dd></div>
    </dl>
    <footer class="person-acts">
      <button type="button" class="btn small" data-open="#dlg-edit" data-fill="<?= $fill ?>"<?= $off ?>><?= icon('edit') ?>Edit</button>
      <?php if ($isMe): ?>
        <a class="btn small" href="account.php"><?= icon('lock') ?>Password &amp; phone</a>
      <?php else: ?>
        <button type="button" class="btn small" data-open="#dlg-password" data-fill="<?= $fill ?>"<?= $off ?>><?= icon('key') ?>Reset password</button>
        <?php if ($on): ?><button type="button" class="btn small" data-open="#dlg-twofa" data-fill="<?= $fill ?>"<?= $off ?>><?= icon('phone') ?>Reset two-step</button><?php endif; ?>
        <button type="button" class="icon-btn danger" data-open="#dlg-delete" data-fill="<?= $fill ?>" title="Delete admin" aria-label="Delete <?= e(admin_label($a)) ?>"<?= $off ?>><?= icon('trash') ?></button>
      <?php endif; ?>
    </footer>
  </article>
<?php endforeach; ?>
</div>

<section class="team-rules" aria-labelledby="rules-h">
  <h2 id="rules-h"><?= icon('info') ?>How admin changes work</h2>
  <ul>
    <li>Every change asks for the 6-digit code from <b>your</b> authenticator app. A right code is trusted for 10 minutes.</li>
    <li>A new admin gets a temporary password, shown once and valid for <?= TEMP_PW_DAYS ?> days. At the first sign-in they choose their own password and set up two-step login.</li>
    <li>Resetting a password or two-step login signs that admin out everywhere.</li>
    <li>You cannot delete yourself or the last admin. Your own password and phone are on the <a href="account.php">Account</a> page.</li>
    <li>Every change is written to the <a href="activity.php?g=admins">Activity log</a>.</li>
  </ul>
</section>

<?php drawer_start('dlg-add', 'add', 'user-plus', 'Add admin', 'They get a temporary password, shown once after you save.', $reopen, $errors); ?>
      <label>Name <span class="muted">(shown in the admin, up to 20 characters)</span>
        <input name="name" maxlength="20" autocomplete="off" placeholder="e.g. Priya" autofocus></label>
      <label>Username <span class="muted">(used to sign in)</span>
        <input name="username" required minlength="3" maxlength="50" pattern="[A-Za-z0-9._\-]{3,50}" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="e.g. priya">
        <span class="field-hint">3–50 letters, digits, dots, hyphens or underscores.</span></label>
      <ol class="drawer-steps">
        <li>You save, and the admin shows a temporary password once. Copy it.</li>
        <li>Send the sign-in page, username and temporary password to them privately.</li>
        <li>At the first sign-in they choose their own password and set up two-step login.</li>
      </ol>
<?php drawer_end('Add admin', 'user-plus', $stepLeft); ?>

<?php drawer_start('dlg-edit', 'edit', 'edit', 'Edit admin', 'Changing <b data-fill-text="label"></b>.', $reopen, $errors); ?>
      <label>Name <span class="muted">(up to 20 characters)</span>
        <input name="name" maxlength="20" autocomplete="off"></label>
      <label>Username
        <input name="username" required minlength="3" maxlength="50" pattern="[A-Za-z0-9._\-]{3,50}" autocomplete="off" autocapitalize="none" spellcheck="false">
        <span class="field-hint">A new username changes how they sign in. Their authenticator app keeps working.</span></label>
<?php drawer_end('Save changes', 'check', $stepLeft); ?>

<?php drawer_start('dlg-password', 'password', 'key', 'Reset password', 'A new temporary password for <b data-fill-text="label"></b>.', $reopen, $errors, 'warn'); ?>
      <div class="drawer-note warn"><?= icon('info') ?><ul>
        <li>Their current password stops working, and they are signed out everywhere.</li>
        <li>You see the new temporary password once, to send them. It works for <?= TEMP_PW_DAYS ?> days.</li>
        <li>At the next sign-in they choose their own password. Their two-step login stays as it is.</li>
      </ul></div>
<?php drawer_end('Reset password', 'refresh', $stepLeft); ?>

<?php drawer_start('dlg-twofa', 'twofa', 'phone', 'Reset two-step login', 'For a lost or new phone of <b data-fill-text="label"></b>.', $reopen, $errors, 'warn'); ?>
      <div class="drawer-note warn"><?= icon('info') ?><ul>
        <li>Their authenticator app and backup codes stop working, and they are signed out everywhere.</li>
        <li>At the next sign-in (with their password) they scan a new QR code on their new phone.</li>
        <li>Do this only when you are sure it is really them asking.</li>
      </ul></div>
<?php drawer_end('Reset two-step login', 'refresh', $stepLeft); ?>

<?php drawer_start('dlg-delete', 'delete', 'trash', 'Delete admin', 'Remove <b data-fill-text="label"></b> from the admin.', $reopen, $errors, 'danger'); ?>
      <div class="drawer-note danger"><?= icon('alert') ?><ul>
        <li>They can no longer sign in, and any open session ends.</li>
        <li>Their posts stay on the blog. The activity log keeps what they did.</li>
        <li>This cannot be undone. To let them back in, add them again.</li>
      </ul></div>
<?php drawer_end('Delete admin', 'trash', $stepLeft, 'danger'); ?>
<?php
page_end();
