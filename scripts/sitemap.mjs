// Runs after `react-router build`. Reads the pre-rendered pages in build/client and writes:
//   sitemap.xml   every indexable page; <lastmod> only where the page states a real date (guides)
//   blog/rss.xml  the guides, newest first
import { readdirSync, readFileSync, statSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join, relative, sep } from "node:path";

const SITE = "https://schemaxsolutions.com";
const ROOT = "build/client";
const SKIP = new Set(["404"]);

if (!existsSync(ROOT)) throw new Error("Run the build first");

const attr = (html, re) => html.match(re)?.[1];
const pages = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      if (name !== "assets") walk(p);
    } else if (name === "index.html") {
      const rel = relative(ROOT, dir).split(sep).join("/");
      if (SKIP.has(rel.split("/")[0])) continue;
      const html = readFileSync(p, "utf8");
      if (/<meta name="robots" content="[^"]*noindex/.test(html)) continue;
      pages.push({
        url: rel ? `${SITE}/${rel}/` : `${SITE}/`,
        article: /<meta property="og:type" content="article"/.test(html),
        title: attr(html, /<title>([^<]*)<\/title>/),
        description: attr(html, /<meta name="description" content="([^"]*)"/),
        lang: attr(html, /<html lang="([^"]+)"/) ?? "en",
        published: attr(html, /<meta property="article:published_time" content="([^"]+)"/),
        modified: attr(html, /<meta property="article:modified_time" content="([^"]+)"/),
      });
    }
  }
})(ROOT);

const guides = pages.filter((p) => p.article).sort((a, b) => (b.published ?? "").localeCompare(a.published ?? ""));
const newest = guides.reduce((m, g) => (g.modified > m ? g.modified : m), "");

// The blog index changes when a guide is added or updated; other pages have no reliable date, so no lastmod.
const lastmod = (p) => p.modified ?? (p.url === `${SITE}/blog/` && newest ? newest : undefined);
const sitemap =
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  pages
    .sort((a, b) => a.url.localeCompare(b.url))
    .map((p) => `  <url><loc>${p.url}</loc>${lastmod(p) ? `<lastmod>${lastmod(p)}</lastmod>` : ""}</url>`)
    .join("\n") +
  `\n</urlset>\n`;
writeFileSync(join(ROOT, "sitemap.xml"), sitemap);

const rfc822 = (d) => new Date(`${d}T09:00:00+05:30`).toUTCString();
const rss =
  `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n<channel>\n` +
  `  <title>Schemax Schematics Blog</title>\n  <link>${SITE}/blog/</link>\n` +
  `  <atom:link href="${SITE}/blog/rss.xml" rel="self" type="application/rss+xml"/>\n` +
  `  <description>Repair guides for mobile technicians: schematics, boardviews, diode readings, shorts, panic logs and UART.</description>\n` +
  `  <language>en-IN</language>\n` +
  (newest ? `  <lastBuildDate>${rfc822(newest)}</lastBuildDate>\n` : "") +
  guides
    .map(
      (g) =>
        `  <item>\n    <title>${(g.title ?? "").replace(/ \| Schemax$/, "")}</title>\n    <link>${g.url}</link>\n    <guid isPermaLink="true">${g.url}</guid>\n` +
        (g.published ? `    <pubDate>${rfc822(g.published)}</pubDate>\n` : "") +
        `    <description>${g.description ?? ""}</description>\n  </item>`,
    )
    .join("\n") +
  `\n</channel>\n</rss>\n`;
mkdirSync(join(ROOT, "blog"), { recursive: true });
writeFileSync(join(ROOT, "blog", "rss.xml"), rss);

console.log(`sitemap.xml: ${pages.length} URLs (${guides.length} guides) · blog/rss.xml: ${guides.length} items`);
