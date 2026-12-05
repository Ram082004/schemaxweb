# Schemax Schematics website

Vite + React Router (pre-render, `ssr: false`) + Tailwind CSS + GSAP, with a PHP JSON API.
Built for Hostinger single shared hosting (no Node.js on the server). See `../docs/website-plan.html`.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Dev server at http://localhost:5173 (`/api/*` is proxied to `http://localhost:8000`) |
| `php -S localhost:8000 -t .` | Local PHP for the API (needs PHP or XAMPP) |
| `npm run build` | Pre-renders every page to `build/client/` and writes `sitemap.xml` |
| `npm run preview` | Serves `build/client/` at http://localhost:4173 |
| `npm run typecheck` | TypeScript check |

## Folders

```
app/
  root.tsx            <html>, fonts, Organization JSON-LD, error page
  routes.ts           route list
  routes/             one file per page (+ _layout.tsx with header/footer)
  components/         Header, Footer, Logo, PageHead, Reveal (GSAP), LegalPage
  lib/site.ts         brand, contacts, nav, plans, seo() helper
  lib/faq.ts          FAQ text + FAQPage JSON-LD
public/               favicon, robots.txt, images (copied into the build)
api/                  PHP API: index.php (router), schema.sql (no tables yet)
scripts/sitemap.mjs   writes build/client/sitemap.xml after build
.htaccess             HTTPS, non-www, /api routing, 404, caching
config.sample.php     copy to config.php (DB login) — goes OUTSIDE public_html
```

## Add a page

1. Create `app/routes/my-page.tsx` with a `meta` export using `seo({...})`.
2. Add `route("my-page", "routes/my-page.tsx")` in `app/routes.ts`.
3. Add `"/my-page"` to `prerender()` in `react-router.config.ts`.

## Upload to Hostinger

1. `npm run build`
2. Upload the **contents** of `build/client/` + `api/` + `.htaccess` to `public_html/`
   (delete the old `assets/` folder first).
3. Upload `config.php` to `domains/yourdomain.com/` (one level above `public_html`).
4. Import `api/schema.sql` in phpMyAdmin (only once it has tables, for the blog).

## To do

- `public/images/og-default.png` (1200×630 share image) is referenced but not added yet.
- Download button link (`#` in `app/routes/home.tsx`) needs the real installer URL.
- Legal pages are drafts — have them checked before going live.
- Blog UI is task 2.
