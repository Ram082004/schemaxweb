<?php
/** Signs out (POST only, with the form token, so another site cannot sign you out). */
declare(strict_types=1);
require __DIR__ . '/inc/bootstrap.php';

if (is_post()) {
    logout_session();
    flash('You are signed out.');
}
redirect('login.php');
