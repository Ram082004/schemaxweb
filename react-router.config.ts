import type { Config } from "@react-router/dev/config";
import { readdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { isLive, postPath } from "./app/content/schedule";

/** `react-router dev` lists every guide (scheduled ones too); a build lists only the guides whose date has come. */
const DEV = process.argv.includes("dev");

/** Paths of the guides in app/content/posts/*.ts. */
async function livePostPaths() {
  const dir = resolve("app/content/posts");
  const files = readdirSync(dir).filter((f) => f.endsWith(".ts"));
  const posts = await Promise.all(files.map((f) => import(/* @vite-ignore */ pathToFileURL(resolve(dir, f)).href).then((m) => m.default)));
  return posts.filter((p) => DEV || isLive(p.date)).map((p) => postPath(p).replace(/\/$/, ""));
}

// Static pre-render for Hostinger single hosting (no Node.js on the server).
// Every path below becomes /path/index.html in build/client/.
export default {
  ssr: false,
  async prerender() {
    return [
      "/",
      "/about",
      "/pricing",
      "/download",
      "/blog",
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
