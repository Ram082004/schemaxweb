// Build-time only: the posts written in the admin (/admin/, stored in the database).
// scripts/pull-posts.mjs saves them from the blog API into db-posts.json before every build.
// A post published after that build is loaded by the browser instead (see db-map.ts).
import { existsSync, readFileSync } from "node:fs";
import type { Post } from "./types";
import { fromApi, textOf, type ApiPost } from "./db-map";

export { textOf };

export const DB_FILE = "app/content/db-posts.json";

export function dbPosts(): Post[] {
  if (!existsSync(DB_FILE)) return [];
  let list: ApiPost[];
  try {
    list = JSON.parse(readFileSync(DB_FILE, "utf8")).posts ?? [];
  } catch (e) {
    console.warn(`⚠ ${DB_FILE} could not be read (${(e as Error).message}); building without database posts.`);
    return [];
  }
  return list.map(fromApi);
}

/** Page paths of the database posts (for the pre-render list in react-router.config.ts). */
export function dbPostPaths(): { slug: string; lang: string }[] {
  return dbPosts().map((p) => ({ slug: p.slug, lang: p.lang }));
}
