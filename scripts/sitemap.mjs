// Runs after `react-router build`: writes build/client/sitemap.xml from the pre-rendered pages.
import { readdirSync, statSync, writeFileSync, existsSync } from "node:fs";
import { join, relative, sep } from "node:path";

const SITE = "https://schemaxsolutions.com";
const ROOT = "build/client";
const SKIP = new Set(["404", "thank-you"]); // noindex pages

const urls = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      if (name !== "assets") walk(p);
    } else if (name === "index.html") {
      const rel = relative(ROOT, dir).split(sep).join("/");
      const skip = SKIP.has(rel.split("/")[0]) || rel.startsWith("blog/designs");
      if (!skip) urls.push(rel ? `${SITE}/${rel}/` : `${SITE}/`);
    }
  }
})(ROOT);

if (!existsSync(ROOT)) throw new Error("Run the build first");
const today = new Date().toISOString().slice(0, 10);
const xml =
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls.sort().map((u) => `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`).join("\n") +
  `\n</urlset>\n`;
writeFileSync(join(ROOT, "sitemap.xml"), xml);
console.log(`sitemap.xml: ${urls.length} URLs`);
