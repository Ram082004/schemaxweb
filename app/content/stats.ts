// Views and likes of the blog posts, kept by the blog API (api/index.php). Browser only.
// A view is counted once a day per browser; a like once per browser, and it can be taken back.
// No sign-in: the browser keeps a random id (localStorage) so its like counts once.
import { useEffect, useState } from "react";
import { apiBase } from "./db-map";

export type Counts = { views: number; likes: number };

const VISITOR = "sx-visitor"; // random id of this browser (32 hex)
const LIKED = "sx-liked"; // slugs this browser liked
const SEEN = "sx-seen"; // slug → time of the last counted view
const DAY = 864e5;

function load<T>(key: string, empty: T): T {
  try {
    const v = JSON.parse(localStorage.getItem(key) ?? "null");
    return v && typeof v === "object" ? (v as T) : empty;
  } catch {
    return empty;
  }
}
function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, typeof value === "string" ? value : JSON.stringify(value));
  } catch {
    /* private mode: counts still work, they are just not remembered */
  }
}

function visitor(): string {
  let id = "";
  try {
    id = localStorage.getItem(VISITOR) ?? "";
  } catch {
    /* no storage */
  }
  if (!/^[a-f0-9]{32}$/.test(id)) {
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    id = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
    save(VISITOR, id);
  }
  return id;
}

async function call(path: string, body?: object) {
  const base = apiBase();
  if (!base) return null; // a preview without the API (GitHub Pages)
  try {
    const res = await fetch(
      base + path,
      body === undefined
        ? { headers: { accept: "application/json" }, cache: "no-store" }
        : { method: "POST", headers: { "content-type": "application/json", accept: "application/json" }, body: JSON.stringify(body), cache: "no-store" },
    );
    const json = await res.json().catch(() => null);
    return res.ok && json?.ok ? json : null;
  } catch {
    return null;
  }
}

const pick = (json: { views?: unknown; likes?: unknown } | null): Counts | null =>
  json ? { views: Number(json.views) || 0, likes: Number(json.likes) || 0 } : null;

/** Counts of one post from useAllCounts(): 0 and 0 for a post nobody has opened yet; null without the API. */
export const countsOf = (all: Record<string, Counts> | null | undefined, slug: string): Counts | null =>
  all ? (all[slug] ?? { views: 0, likes: 0 }) : null;

/** 1234 → "1.2K". */
export const fmtCount = (n: number) => new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n);

/** Views and likes of every post, by slug (the blog list). Null without the API. */
export function useAllCounts() {
  const [all, setAll] = useState<Record<string, Counts> | null>(null);
  useEffect(() => {
    let off = false;
    call("/stats").then((json) => {
      if (off || !json?.stats) return;
      const rows = json.stats as Record<string, [number, number]>;
      setAll(Object.fromEntries(Object.entries(rows).map(([slug, [views, likes]]) => [slug, { views, likes }])));
    });
    return () => {
      off = true;
    };
  }, []);
  return all;
}

/**
 * One post page: counts its view (once a day per browser), and gives its counts and a like button state.
 * `counts` stays null without the API (the page then shows no counts).
 */
export function usePostStats(slug: string) {
  const [counts, setCounts] = useState<Counts | null>(null);
  const [liked, setLiked] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let off = false;
    setCounts(null);
    setLiked(load<string[]>(LIKED, []).includes(slug));
    const seen = load<Record<string, number>>(SEEN, {});
    const now = Date.now();
    for (const k of Object.keys(seen)) if (!(now - seen[k] < DAY)) delete seen[k];
    const fresh = !seen[slug];
    (fresh ? call(`/posts/${slug}/view`, {}) : call(`/stats/${slug}`)).then((json) => {
      if (fresh && json) seen[slug] = now;
      save(SEEN, seen);
      if (!off) setCounts(pick(json));
    });
    return () => {
      off = true;
    };
  }, [slug]);

  /** Like, or take the like back. The heart changes at once; it goes back if the API says no. */
  async function toggle() {
    if (!counts || busy) return;
    const next = !liked;
    const before = counts;
    setBusy(true);
    setLiked(next);
    setCounts({ ...counts, likes: Math.max(0, counts.likes + (next ? 1 : -1)) });
    const json = await call(`/posts/${slug}/like`, { liked: next, visitor: visitor() });
    if (json) {
      const list = load<string[]>(LIKED, []).filter((s) => s !== slug);
      save(LIKED, next ? [...list, slug] : list);
      setCounts(pick(json));
    } else {
      setLiked(!next);
      setCounts(before);
    }
    setBusy(false);
  }

  return { counts, liked, busy, toggle };
}
