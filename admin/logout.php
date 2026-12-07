<?php
/** Signs out (POST only, with the form token, so another site cannot sign you out). */
declare(strict_types=1);
require __DIR__ . '/inc/bootstrap.php';

if (is_post()) {
    // current_admin() itself signs out (and says so) a session that was idle too long.
    $admin = current_admin();
    if ($admin) {
        activity_log('signout', [], $admin);
    }
    logout_session();
    if ($admin) {
        flash('You are signed out.');
    }
}
redirect('login.php');
