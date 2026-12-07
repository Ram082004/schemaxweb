// Build-time only (".server"): the full text of every guide. Pages get what they need through their loader.
import type { Block, Post } from "./types";
import { isLive, postPath } from "./schedule";
import { CLUSTER_ORDER, topicOf, type PostCard } from "./meta";
import { dbPosts, textOf } from "./db-posts.server";

export type { Post };

// Two sources: every file in ./posts is one guide, and the posts written in the admin (database).
// A database post with the same address as a file guide replaces it.
const files = import.meta.glob<{ default: Post }>("./posts/*.ts", { eager: true });
const fromDb = dbPosts();
const dbPaths = new Set(fromDb.map(postPath));
const fromFiles = Object.values(files)
  .map((m) => m.default)
  .filter((p) => !dbPaths.has(postPath(p)));

const tie = (a: Post, b: Post) => CLUSTER_ORDER.indexOf(a.cluster) - CLUSTER_ORDER.indexOf(b.cluster);
/** Live guides newest first; in dev, scheduled guides follow in the order they go live. */
const byNewest = (a: Post, b: Post) => {
  const la = isLive(a.date), lb = isLive(b.date);
  if (la !== lb) return la ? -1 : 1;
  return (la ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)) || tie(a, b);
};

/** In `npm run dev` every guide shows (scheduled ones are marked). A build has only live guides. */
const SHOW_SCHEDULED = import.meta.env.DEV;

export const POSTS: Post[] = [...fromFiles, ...fromDb]
  .filter((p) => SHOW_SCHEDULED || isLive(p.date))
  .sort(byNewest);

export const isScheduled = (p: Post) => !isLive(p.date);

/** Every published guide address. A link to a guide not in here (it goes live later) shows as plain text, see live-links.ts. */
export const LIVE_PATHS: ReadonlySet<string> = new Set(POSTS.map(postPath));

export const findPost = (slug: string, lang: "en" | "hi") => POSTS.find((p) => p.slug === slug && p.lang === lang);

/** Plain text of a post, for word counts. */
const blockText = (b: Block): string =>
  "p" in b ? b.p : "h3" in b ? b.h3 : "note" in b ? b.note : "ul" in b ? b.ul.join(" ") : "ol" in b ? b.ol.join(" ") : [...b.table.head, ...b.table.rows.flat()].join(" ");

export function readMins(p: Post) {
  const text = p.html
    ? `${p.answer} ${textOf(p.html)}`
    : [p.answer, ...p.sections.flatMap((s) => [s.h, ...s.body.map(blockText)]), ...p.mistakes, ...p.faq.flatMap((f) => [f.q, f.a])].join(" ");
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(2, Math.round(words / (p.lang === "hi" ? 160 : 200)));
}

export const toCard = (p: Post): PostCard => {
  const topic = topicOf(p);
  return {
    slug: p.slug,
    lang: p.lang,
    path: postPath(p),
    title: p.title,
    description: p.description,
    topic: topic.key,
    topicName: topic.name,
    pillar: !!p.pillar,
    date: p.date,
    cover: p.cover,
    image: p.image,
    tag: p.tag,
    mins: readMins(p),
    scheduled: isScheduled(p),
  };
};

/** Same language and topic first, pillar guides before the others; never the other-language twin. */
export function related(p: Post, n = 3): Post[] {
  const key = topicOf(p).key;
  const score = (x: Post) => (x.lang === p.lang ? 0 : 10) + (topicOf(x).key === key ? 0 : 5) + (x.pillar ? 0 : 1);
  return POSTS.filter((x) => x !== p && x.slug !== p.alternate && !(x.slug === p.slug && x.lang !== p.lang))
    .sort((a, b) => score(a) - score(b))
    .slice(0, n);
}
