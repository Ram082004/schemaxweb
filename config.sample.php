<?php
// Copy to config.php and upload it to domains/yourdomain.com/ (OUTSIDE public_html).
// Never commit or upload the real config.php into public_html.
// Used by api/ (the website's blog API) and admin/ (the blog admin).
return [
    // Database (hPanel → Databases → MySQL Databases)
    'host' => 'localhost',
    'db'   => 'schemax',
    'user' => '',
    'pass' => '',

    // Encrypts the authenticator-app keys in the database. 32 random bytes, base64.
    // The admin's Account page shows a fresh one to copy if this is empty.
    // Keep it secret and NEVER change it later (every admin would have to set up two-step login again).
    'app_key' => '',

    // Lets you create the first admin at /admin/setup.php (any long random text).
    // Delete this line once the admin exists.
    'setup_key' => '',

    // Optional settings:
    // 'require_2fa'   => true,   // admins must use an authenticator app (recommended)
    // 'upload_max_mb' => 5,      // largest picture upload, in MB
    // 'data_dir'      => '/home/u123456789/schemax-admin-data', // sign-in counters (default: PHP's temp folder)
];
