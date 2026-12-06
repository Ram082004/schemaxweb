// Posts written in the admin, as the blog API returns them (api/index.php), turned into the Post the pages use.
// Plain TypeScript with no Node.js or Vite-only imports (react-router.config.ts loads it too): the build uses it (db-posts.server.ts), and so does the browser
// for a post published after the last build (it loads it from the API, see blog.tsx and blog-post.tsx).
import type { Post } from "./types";
import { postPath, topicOf, type PostCard } from "./meta";

/** One post as GET /api/posts returns it; `body` only with ?full=1 or from /api/posts/{slug}. */
export type ApiPost = {
  slug: string;
  language: "en" | "hi";
  title: string;
  subtitle: string | null;
  summary: string | null;
  category: string;
  tags: string[];
  cover: { path: string; alt: string } | null;
  pillar: boolean;
  published: string; // "2026-12-06 10:00:00", India time
  revised: string | null;
  seo: { title: string | null; description: string | null };
  translation: string | null;
  /** About how many words the body has (the list sends this instead of the body). */
  words?: number;
  body?: string;
};

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", nbsp: " " };

/** Plain text of some HTML. */
export const textOf = (html: string) =>
  html
    .replace(/<[^>]+>/g, " ")
    .replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_, e: string) => ENTITIES[e])
    .replace(/\s+/g, " ")
    .trim();

/** Cuts text at a word boundary. */
const clip = (s: string, n: number) => {
  if (s.length <= n) return s;
  const cut = s.lastIndexOf(" ", n - 1);
  return `${s.slice(0, cut > n * 0.6 ? cut : n - 1)}…`;
};

/**
 * Gives every H2 an id (s1, s2 …) for the "On this page" list, and puts each table in a box that
 * scrolls sideways on phones. The admin saves tables without attributes and headings with at most a
 * text-align style (admin/inc/html.php).
 */
function prepare(html: string) {
  const toc: { id: string; label: string }[] = [];
  const out = html
    .replace(/<h2((?:\s+style="[^"]*")?)>([\s\S]*?)<\/h2>/g, (whole: string, attrs: string, inner: string) => {
      const label = textOf(inner);
      if (!label) return whole; // an empty heading gets no row in the list
      const id = `s${toc.length + 1}`;
      toc.push({ id, label });
      return `<h2 id="${id}"${attrs}>${inner}</h2>`;
    })
    .replace(/<table>([\s\S]*?)<\/table>/g, '<div class="table-wrap"><table>$1</table></div>');
  return { html: out, toc };
}

export function fromApi(r: ApiPost): Post {
  const { html, toc } = prepare(r.body ?? "");
  return {
    slug: r.slug,
    lang: r.language === "hi" ? "hi" : "en",
    title: r.title,
    seoTitle: r.seo?.title || undefined,
    // Google shows about 160 characters: a long excerpt is cut at a word (the full excerpt still shows on the page).
    description: r.seo?.description || (r.summary ? clip(r.summary.trim(), 160) : "") || clip(textOf(html), 155),
    subtitle: r.subtitle || undefined,
    cluster: "read", // not shown: the category is (see topicOf in meta.ts)
    category: r.category,
    pillar: r.pillar,
    date: r.published.slice(0, 10),
    updated: r.revised ? r.revised.slice(0, 10) : undefined,
    cover: "board",
    image: r.cover ? { src: r.cover.path, alt: r.cover.alt } : undefined,
    tag: r.tags[0] ?? r.category,
    answer: r.summary ?? "",
    sections: [],
    mistakes: [],
    faq: [],
    alternate: r.translation || undefined,
    html,
    toc,
  };
}

/** Reading time in minutes (same rule as readMins in posts.server.ts). */
export const minsOf = (words: number, lang: "en" | "hi") => Math.max(2, Math.round(words / (lang === "hi" ? 160 : 200)));

/* ---------- in the browser: posts published after the last build ---------- */

/** The blog API of this site ("/api"), or "" on a preview without one (e.g. GitHub Pages). */
export const apiBase = () => (import.meta.env.BASE_URL === "/" ? "/api" : "");

async function getJson(url: string) {
  const res = await fetch(url, { headers: { accept: "application/json" }, cache: "no-store" });
  const json = await res.json().catch(() => null);
  return res.ok && json?.ok ? json : null;
}

/** Cards of every live admin post right now, or null if the API cannot be reached. */
export async function liveCards(): Promise<PostCard[] | null> {
  if (!apiBase()) return null;
  try {
    const json = await getJson(`${apiBase()}/posts`);
    if (!Array.isArray(json?.posts)) return null;
    return (json.posts as ApiPost[]).map((r) => {
      const p = fromApi(r);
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
        mins: minsOf(r.words ?? textOf(r.summary ?? "").split(" ").length, p.lang),
        scheduled: false,
      };
    });
  } catch {
    return null;
  }
}

/** One live admin post with its body, or null if there is none with this address. */
export async function livePost(slug: string, lang: "en" | "hi"): Promise<Post | null> {
  if (!apiBase() || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return null;
  try {
    const json = await getJson(`${apiBase()}/posts/${slug}`);
    const r = json?.post as ApiPost | undefined;
    return r && (r.language === "hi" ? "hi" : "en") === lang ? fromApi(r) : null;
  } catch {
    return null;
  }
}
