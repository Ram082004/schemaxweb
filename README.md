# Schemax Schematics website

Vite + React Router (pre-render, `ssr: false`) + Tailwind CSS + GSAP, with a PHP JSON API and a PHP blog admin.
Built for Hostinger single shared hosting (no Node.js on the server). See `../docs/website-plan.html`.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Dev server at http://localhost:5173 (`/api/*` is proxied to `http://localhost:8000`) |
| `npm run admin` | Local server for the admin, the API and the built website at http://localhost:8000 (uses MAMP's PHP; see Local testing) |
| `npm run build:local` | Same as `npm run build`, with the posts from your local admin |
| `npm run build:editor` | Rebuilds the admin's post editor (`admin-src/editor.js` → `admin/assets/editor.js`) after you change it |
| `npm run build` | Saves the live admin posts from the API, pre-renders every page to `build/client/`, writes `sitemap.xml` |
| `npm run posts:pull` | Only saves the admin posts (stops with an error if the API is down) |
| `npm run preview` | Serves `build/client/` at http://localhost:4173 |
| `npm run typecheck` | TypeScript check |

## Folders

```
app/
  root.tsx            <html>, fonts, Organization JSON-LD, error page
  routes.ts           route list
  routes/             one file per page (+ _layout.tsx with header/footer)
  components/         Header, Footer, Logo, PageHead, Reveal (GSAP), LegalPage, blog/
  content/posts/      guides written as files (one .ts file per guide)
  content/db-posts.server.ts   posts written in the admin (read from db-posts.json at build time)
  content/db-map.ts   turns an API post into a page post; loads newer admin posts in the browser
  lib/site.ts         brand, contacts, nav, plans, seo() helper
public/               favicon, robots.txt, images (copied into the build)
api/                  PHP API: index.php (read-only blog API), schema.sql (database tables)
admin/                Schemax Schematics Admin (PHP: sign-in with authenticator app, blog posts, WebP pictures, n8n) — see admin/README.md
admin-src/            source of the admin's post editor (TipTap); built into admin/assets/editor.js
scripts/              pull-posts.mjs (before build), sitemap.mjs (after build), build-editor.mjs, local server
codefile.html         a visual map of every code file and what it does (open it in a browser)
.htaccess             HTTPS, non-www, /api routing, new blog posts → SPA page, 404, caching, blocks config/SQL files
config.sample.php     copy to config.php (database + keys) — goes OUTSIDE public_html
```

## Blog: two kinds of posts

1. **Guides as files** in `app/content/posts/` (the first 14). They go live on their date.
2. **Posts written in the admin** (`/admin/`, stored in the `blog_posts` table). `npm run build` downloads the
   live ones from `https://schemaxsolutions.com/api/posts` and makes a page for each, next to the guides.
   A post with the same address as a file guide replaces that guide.

**A post you publish in the admin shows on the blog at once.** The pages are built ahead of time, but `/blog/` and
the post pages ask the API for the admin's posts when they open (`app/content/db-map.ts`): new posts are added, changed
ones show their new text, unpublished ones disappear. A post that is not in the build yet has no HTML file: `.htaccess`
sends its address to the SPA page (`__spa-fallback.html`), which loads it from `/api/posts/<slug>`.
Still run `npm run build` and upload after new posts: the built HTML is what Google, the sitemap and link previews read.

**Views and likes** are counted for every post (guides and admin posts) by `api/index.php`, with no sign-in:
`app/content/stats.ts` sends a view once a day per browser and a like once per browser (it can be taken back).
Admin posts keep them in `blog_posts.view_count` / `like_count`; the guide files, which have no row, in
`blog-stats/guides.json` next to `config.php` (made by itself, outside `public_html`, never uploaded). Bots and scripts
are not counted, and one address can add at most 120 views and 30 likes an hour. The blog list shows them on the
cards; a post page shows its views and a heart button.

**The top of `/blog/`** is a carousel (`app/components/blog/Spotlight.tsx`): up to 6 posts in random order, a new one
every 6 seconds, ‹ › on both sides. It stops while the pointer or keyboard is on it, and for readers who ask for less motion.
Admin posts are either a draft (never leaves the admin) or published; there is no scheduling. If the API cannot be
reached, the build uses the posts saved last time (`app/content/db-posts.json`) and prints a ⚠ warning.

## Admin (`/admin/`)

- Admin sign-in only (no visitor accounts). Password + 6-digit code from an authenticator app
  (Google Authenticator, Microsoft Authenticator, Authy, 2FAS), or a one-time backup code.
- Dashboard (`/admin/`): published / draft counts, recently edited posts, drafts to finish, published posts missing
  a cover, summary or SEO description, and posts by category.
- Sign-in page: "Schemax Schematics Admin", password + authenticator code. Messages open as popups everywhere.
- Blog posts (`/admin/posts.php`): library with All / Published / Drafts tabs, search (title, slug, tag or ID), language and
  category filters, cover thumbnails, views and likes, a preview, delete for one or several ticked posts, page numbers and
  10 / 15 / 25 / 50 rows per page. New posts start from its **Add post** button. The **n8n** box next to it turns on
  posting from n8n (key, category, draft or published; see admin/README.md).
- Post editor (`/admin/post.php`): the same editor as the W2R admin (TipTap, dark toolbar): headings, bold/italic/
  underline/strike, super/subscript, lists and check lists, quote, divider, alignment, text colour, highlight, links,
  pictures (button, paste or drag), tables. Cover picture by upload or by the address of a picture on this site;
  SEO fields filled from the title and subtitle; a Google preview; English/Hindi with a link between the two versions.
  Under each field a length guide (green / amber / red) and under the editor a Length check (words, sections,
  paragraph and sentence length, pictures): see the table in admin/README.md.
- Preview (`/admin/preview.php?id=…`): a saved post (drafts too) laid out like the blog page, with **Cancel**.
- Pictures are saved as **WebP** (any type uploaded: JPG, PNG, GIF, BMP, AVIF, WebP) in `public_html/uploads/blog/YYYY/MM/`. **Never delete the `uploads/` folder when you
  upload a new build.**

Security: passwords are bcrypt hashes; the authenticator key is encrypted (AES-256-GCM, `app_key`); each code
works once; 5 wrong passwords or codes lock that IP / account for 15 minutes; every form has a CSRF token and
must come from the same site; session cookie is HttpOnly, Secure, SameSite=Strict and only for `/admin/`;
signed out after 1 hour idle (12 hours at most); changing the password signs out every other browser; post HTML
is cleaned when saved (no scripts, no event attributes, no `javascript:` links); uploads are checked by their
real content and nothing in `uploads/` can run as a script; strict Content-Security-Policy; `noindex`.

## First time on Hostinger

1. **PHP:** hPanel → Advanced → PHP Configuration → PHP 8.1 or newer.
2. **Database:** hPanel → Databases → MySQL Databases: create a database and a user. In phpMyAdmin, select it
   and import `api/schema.sql` (creates `admin` and `blog_posts`).
3. **config.php:** copy `config.sample.php` to `config.php`, fill in the database name, user and password, and a
   `setup_key` (any long random text). Upload it to `domains/schemaxsolutions.com/`, one level **above** `public_html`.
4. **Upload the site** (see below), then open `https://schemaxsolutions.com/admin/setup.php`: type the setup key,
   choose a username and password. Then remove `setup_key` from config.php.
5. **Two-step login:** sign in. The Account page shows an `app_key` line: add it to config.php (keep it forever),
   reload, scan the QR code with your authenticator app, type the code, and **save the 8 backup codes**.
6. **Check:** `https://schemaxsolutions.com/api/health` shows `{"ok":true,"db":true}`.

Lost the phone and the backup codes? In phpMyAdmin run
`UPDATE admin SET totp_enabled = 0, totp_secret = NULL, backup_codes = NULL WHERE username = 'your-name';`
then sign in and set it up again.

## Upload to Hostinger

1. `npm run build`
2. Upload the **contents** of `build/client/` + `api/` + `admin/` + `.htaccess` to `public_html/`
   (`admin/assets/editor.js` is already built; do not upload `admin-src/`, `scripts/` or `codefile.html`)
   (delete the old `assets/` folder first; keep `uploads/`).
3. `config.php` stays in `domains/schemaxsolutions.com/` (one level above `public_html`). The API makes
   `blog-stats/` there by itself (view and like counts of the guide files): never delete it.

## Local testing (MAMP)

First time:
1. In MAMP's phpMyAdmin, create a database (e.g. `schemax`) and import `api/schema.sql`.
2. Put a `config.php` next to this README (it is git-ignored and blocked by `.htaccess`) with
   `'host' => '127.0.0.1', 'db' => 'schemax', 'user' => 'root', 'pass' => 'root'` and a `setup_key`.

Every time (start MAMP first):

| Command | What it does |
|---|---|
| `npm run admin` | Starts MAMP's PHP at http://localhost:8000 and opens the admin. `/admin/` and `/api/` run from this folder, `/uploads/` are the admin's pictures, everything else is the built website (`build/client/`), like on Hostinger. Ctrl+C stops it. |
| `npm run build:local` | Builds the website with the posts from your local admin (run it while `npm run admin` is running). Posts show on http://localhost:8000/blog/ even before this; the build makes them full pages. |

`npm run admin` finds MAMP's newest PHP 8 by itself (or set `PHP_BIN`); `PORT=8001` uses another port and
`npm run admin -- --no-open` does not open the browser. A normal `npm run build` (for Hostinger) never reuses
the posts saved by `build:local`.

## Add a page

1. Create `app/routes/my-page.tsx` with a `meta` export using `seo({...})`.
2. Add `route("my-page", "routes/my-page.tsx")` in `app/routes.ts`.
3. Add `"/my-page"` to `prerender()` in `react-router.config.ts`.

## To do

- `public/images/og-default.png` (1200×630 share image) is referenced but not added yet.
- Download button link (`#` in `app/routes/home.tsx`) needs the real installer URL.
- Legal pages are drafts — have them checked before going live.
