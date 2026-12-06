# Schemax Schematics Admin

The private area behind the website, where the blog posts are written: `https://schemaxsolutions.com/admin/`.
Admin sign-in only (no visitor accounts). PHP 8.1+ with PDO and MySQL/MariaDB; no framework, no Composer.

## Pages

| Page | What it is for |
|---|---|
| `login.php` → `verify.php` | Sign in: password, then the 6-digit code from the authenticator app (or a backup code). |
| `index.php` | Dashboard: published and draft counts, recently edited posts, drafts to finish, published posts missing something, posts by category. |
| `posts.php` | **Blog posts**: library of every post: All / Published / Drafts, search (title, slug, tag or ID), filters, cover thumbnails, views and likes, preview, edit, delete one or several, page numbers and 10 / 15 / 25 / 50 rows per page. |
| `post.php` | Write or edit a post (same layout and editor as the W2R admin). |
| `preview.php?id=…` | A saved post, drafts too, laid out like the blog page. **Cancel** (or Esc) closes the preview. |
| `account.php` | Profile banner, change password, two-step login (QR code, backup codes, move to a new phone). |
| `setup.php` | Makes the first admin; works only while `setup_key` is in config.php. |
| `delete.php`, `upload.php`, `logout.php`, `n8n-settings.php` | Form and picture endpoints (POST only, with the form token). |
| `n8n.php` | The address n8n sends new posts to (POST with the n8n key; see below). |

Messages (saved, deleted, errors) and "Are you sure?" questions open as popups. **Cancel** is red everywhere.
The browser tab shows the Schemax logo (`assets/favicon.png`).

## Writing a post

1. **Blog posts → Add post** (the button at the top right of the Blog posts page).
2. Type the **title**. The meta title, keywords and slug fill themselves while you type (new posts only; once you
   type in one of them yourself it stays as you wrote it). The **subtitle** fills the excerpt and meta description.
3. Choose **Status** (Draft or Published) and **Category**.
4. **Cover image**: *Upload* a JPG, PNG, WebP, GIF, BMP or AVIF (1200 × 630 is best), or *URL* to reuse a picture that is already on this
   site (for example `/uploads/blog/2026/12/board.jpg`). Pictures from other websites are refused; save them and
   upload them. Fill in **Cover picture text** (what the picture shows).
5. Write in the editor. Use **Heading 2** for each main step: they make the "On this page" list on the blog.
   Pictures: the picture button, paste (Ctrl+V) or drag them into the text. Click a picture for *Alt text* / *Delete*.
   Pictures in a post must be on this website: when you paste an article, pictures from other websites are left
   out (the editor says how many); save them and add them with the picture button.
6. Check the **length guide** under each field and the **Length check** under the editor (green = good,
   amber = short or empty, red = too long), and the **Google preview**. Then **Publish post** / **Save draft**.

### How long should each part be?

| Part | Good length | Why |
|---|---|---|
| Title | 40–70 characters | One clear line on the post, at most 3 lines on a card |
| Sub title | 60–140 characters (optional) | One sentence under the title |
| Excerpt | 150–350 characters (2–3 sentences) | Shown first as "The short answer" and on the cards |
| Meta title | 40–60 characters **with** " \| Schemax" (about 50 of your own) | Google cuts longer titles; empty = the title |
| Meta description | 120–160 characters | Google shows about 160; empty = the excerpt (cut at 160) |
| Keywords / tags | 3–8 keywords, 2–6 tags | |
| Slug | 15–60 characters (3–7 words) | Short addresses are easier to share |
| Body | 800–2,500 words (4–12 min read) | The 14 guides have 900–2,000 |
| Sections | a Heading 2 every 150–400 words | They make the "On this page" list |
| Paragraphs | 2–4 sentences, under 100 words | Easy to read on a phone |
| Sentences | 12–20 words on average, none over 30 | |
| Pictures | about 1 every 300–500 words | |

These are guides, not rules: a post saves whatever the lengths are.

There is **no scheduling**: a post is a draft or published. Drafts never leave the admin.

**When does the blog show it?** At once. The website is built ahead of time, but its blog page and post pages ask the
API for the admin's posts when they open: a post published (or changed, or unpublished) after the last build shows
straight away. The next `npm run build` and upload makes it a full page in the HTML too, which is what Google and
link previews read, so still build after a batch of new posts.

**Views and likes.** The blog counts them by itself, with no sign-in for readers: a view once a day per browser,
a like once per browser (the reader can take it back). Search engines, link previews and scripts are not counted,
and one address cannot add more than 120 views or 30 likes an hour. **Blog posts** shows each post's views and
likes; the post form shows them under *Address and language*. Counting does not change "Last saved".

**Pictures are saved as WebP.** Every upload (cover, editor, n8n), whatever its type, is stored as a `.webp` file:
photos taken sideways are turned upright and pictures wider or higher than 2400 px are made smaller. A WebP that is
already small enough is kept as it is. This needs PHP's GD extension with WebP (on at Hostinger and in MAMP).

## n8n automation

**Blog posts → n8n** (next to *Add post*): turn it on, choose the category for posts that name none and whether n8n
posts are saved as drafts or published, and make a key (shown once: copy it into n8n). The box shows the address,
the key's last 4 characters and the four category names n8n can send (click one to copy it).

In n8n, add an **HTTP Request** node: `POST https://schemaxsolutions.com/admin/n8n.php`, header `X-Api-Key: <key>`
(or `Authorization: Bearer <key>`), JSON body:

```json
{ "title": "…", "body": "<p>…</p>", "category": "Mobile", "tags": ["Android", "Charging"],
  "subtitle": "…", "summary": "…", "slug": "…", "language": "en", "seo_title": "…", "seo_description": "…" }
```

Only `title` and `body` are needed (plain text with blank lines between paragraphs works too). For a cover picture,
send a form (multipart) with the same fields plus a `cover` file. The answer is JSON:
`{ "ok": true, "id": 12, "slug": "…", "status": "draft", "url": "…", "edit": "…" }`, or `{ "ok": false, "error": "…" }`.
The post goes through the same checks and HTML cleaning as the editor; a slug already used gets `-2`, `-3` ….
Limits: 10 wrong keys per 15 minutes from one IP, 30 posts per hour. *New key* stops the old one at once.
The settings are kept in `admin-settings.json` next to `config.php` (outside `public_html`; only a hash of the key).
If you turn on the IP lock in `admin/.htaccess`, n8n's server must be allowed too.

## Editor

The editor is [TipTap](https://tiptap.dev) (MIT), bundled into `assets/editor.js` from `../admin-src/editor.js`
by `npm run build:editor`. The admin's Content-Security-Policy only allows scripts from this site, so it is never
loaded from a CDN. After changing `admin-src/editor.js`, run `npm run build:editor` and upload `admin/assets/editor.js`.

Whatever the editor sends, `inc/html.php` cleans it again before it is saved: only article tags are kept, and the
only inline styles allowed are text alignment, text colour and highlight colour (plain colour values only), and
pictures must be files of this website (`/uploads/…`). Empty headings and paragraphs are removed.
Headings H1, H5 and H6 become H2 / H4 (the page title is the only H1).

## Files

```
admin/
  index.php, posts.php, post.php, preview.php, account.php     pages
  login.php, verify.php, setup.php, logout.php                   sign-in
  delete.php, upload.php, n8n-settings.php                       POST endpoints
  n8n.php                                                        new posts from n8n (key, not session)
  inc/bootstrap.php   config, database (PDO), session, CSRF, security headers
  inc/auth.php        admins, passwords, rate limits, sign-in steps
  inc/totp.php        authenticator codes (RFC 6238), encrypted keys, backup codes
  inc/posts.php       post rules: read, check, save; pictures (saved as WebP); draft / published
  inc/n8n.php         n8n settings (admin-settings.json) and key
  inc/html.php        cleans post HTML before it is saved
  inc/layout.php      page frames (sidebar, sign-in pages), popups (notice), icons, helpers
  assets/admin.css    the whole admin design
  assets/admin.js     popups and "Are you sure?", password boxes, codes, posts list, n8n box, preview Cancel,
                      post form, Google preview
  assets/editor.js    built post editor (do not edit; edit ../admin-src/editor.js)
  assets/qrcode.js    QR code drawing for the authenticator setup (MIT)
```

## Security in short

bcrypt passwords; authenticator key encrypted with `app_key` (AES-256-GCM); each code works once; 5 wrong tries lock
for 15 minutes; CSRF token and same-site check on every form; session cookie HttpOnly, Secure, SameSite=Strict,
only for `/admin/`; signed out after 1 hour idle (12 hours at most); strict Content-Security-Policy; `noindex`;
uploads checked by their real content and saved as WebP, and nothing in `uploads/` can run as a script; the n8n
address takes only a long random key (kept as a hash) and has its own limits.

Lost the phone and the backup codes? In phpMyAdmin:
`UPDATE admin SET totp_enabled = 0, totp_secret = NULL, backup_codes = NULL WHERE username = 'your-name';`

## Local testing

With MAMP running: `npm run admin` (opens `http://localhost:8000/admin/`). Published posts show on the local blog at
once; `npm run build:local` makes them full pages. See the main README.
