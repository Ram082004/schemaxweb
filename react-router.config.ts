import type { Config } from "@react-router/dev/config";
import { readdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { isLive, postPath } from "./app/content/schedule";
import { dbPostPaths } from "./app/content/db-posts.server";

/** `react-router dev` lists every guide (scheduled ones too); a build lists only the guides whose date has come. */
const DEV = process.argv.includes("dev");

/**
 * "/blog/x" and "/blog/x/". Guide links end with a slash, and on a click React Router fetches the page data
 * from "/blog/x/_.data"; without the slash it fetches "/blog/x.data". Pre-rendering both writes both files
 * (the HTML is the same file, blog/x/index.html).
 */
const withSlash = (path: string) => [path.replace(/\/$/, ""), path.replace(/\/?$/, "/")];

/** Paths of the guides in app/content/posts/*.ts and of the posts written in the admin (all live). */
async function livePostPaths() {
  const dir = resolve("app/content/posts");
  const files = readdirSync(dir).filter((f) => f.endsWith(".ts"));
  const posts = await Promise.all(files.map((f) => import(/* @vite-ignore */ pathToFileURL(resolve(dir, f)).href).then((m) => m.default)));
  const paths = posts.filter((p) => DEV || isLive(p.date)).map(postPath);
  return [...new Set([...paths, ...dbPostPaths().map(postPath)])].flatMap(withSlash);
}

// Static pre-render for Hostinger single hosting (no Node.js on the server).
// Every path below becomes /path/index.html in build/client/.
export default {
  ssr: false,
  // Same as Vite's base: "/" for the real site, "/web-tool/" on the GitHub Pages preview.
  basename: process.env.BASE_PATH || "/",
  async prerender() {
    return [
      "/",
      "/about",
      "/pricing",
      ...withSlash("/download"),
      ...withSlash("/blog"),
      ...(await livePostPaths()),
      "/faq",
      "/contact",
      "/privacy-policy",
      "/terms",
      "/refund-policy",
      "/delivery-policy",
      "/404",
    ];
  },
} satisfies Config;
