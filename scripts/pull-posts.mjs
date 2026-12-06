// Runs before `react-router build` (npm run build). Saves the live posts written in the admin from the
// blog API to app/content/db-posts.json; the build turns each one into a page next to the file guides.
//
//   npm run build:local                                 posts from the local server (npm run admin)
//   BLOG_API=http://localhost:8000/api npm run build   use another API (default: the real site)
//
// If the API cannot be reached, the build goes on with the copy saved last time (or without database
// posts) and prints a warning. `npm run posts:pull` instead stops with an error.
import { existsSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";

const LOCAL = `http://localhost:${process.env.PORT || 8000}/api`;
const API = (process.env.BLOG_API || (process.argv.includes("--local") ? LOCAL : "https://schemaxsolutions.com/api")).replace(/\/+$/, "");
const FILE = "app/content/db-posts.json";
const strict = process.argv.includes("--strict");

try {
  const res = await fetch(`${API}/posts?full=1`, { headers: { accept: "application/json" }, signal: AbortSignal.timeout(20000) });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.ok || !Array.isArray(json.posts)) throw new Error(json.error || `HTTP ${res.status}`);
  writeFileSync(FILE, `${JSON.stringify({ from: API, saved: new Date().toISOString(), posts: json.posts }, null, 1)}\n`);
  console.log(`Blog posts from ${API}: ${json.posts.length} live → ${FILE}`);
} catch (e) {
  const msg = `Could not read the blog posts from ${API}/posts (${e.message}).`;
  if (strict) {
    console.error(`✖ ${msg}`);
    process.exit(1);
  }
  // Reuse the saved copy only if it came from the same API: a local test copy must never reach the real site.
  let savedFrom = "";
  try { savedFrom = JSON.parse(readFileSync(FILE, "utf8")).from || ""; } catch {}
  if (savedFrom && savedFrom !== API) unlinkSync(FILE);
  console.warn(`⚠ ${msg} ${savedFrom === API ? "Using the copy saved last time." : "Building without database posts."}`);
}
