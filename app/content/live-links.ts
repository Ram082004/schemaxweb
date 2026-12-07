import { SITE } from "~/lib/site";
import type { Block, Post } from "./types";

/**
 * Guides go live on their date, but a guide can already link to one that goes live later. On the site
 * that link would be a 404 (bad for readers and for Google), so until the other guide is live its words
 * show as plain text. The first build after that guide's date makes them a link again by itself.
 *
 * `live` is every published address, e.g. "/blog/<slug>/" and "/hi/blog/<slug>/" (postPath).
 * Only links to guides are touched: other pages, files (rss.xml) and outside sites stay as they are.
 */
const GUIDE = /^\/(?:hi\/)?blog\/[^/.#?]+\/?$/;

const isDead = (href: string, live: ReadonlySet<string>) => {
  const path = (href.startsWith(`${SITE.url}/`) ? href.slice(SITE.url.length) : href).split(/[?#]/)[0];
  return GUIDE.test(path) && !live.has(path.endsWith("/") ? path : `${path}/`);
};

/** [label](/blog/x/) → label, when /blog/x/ is not live. */
const md = (s: string, live: ReadonlySet<string>) =>
  s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (link, label: string, href: string) => (isDead(href, live) ? label : link));

/** <a href="/blog/x/">label</a> → label, when /blog/x/ is not live (posts written in the admin). */
const html = (s: string, live: ReadonlySet<string>) =>
  s.replace(/<a\b[^>]*?\bhref\s*=\s*(["'])(.*?)\1[^>]*>([\s\S]*?)<\/a>/gi, (link, _q, href: string, label: string) =>
    isDead(href, live) ? label : link,
  );

const block = (b: Block, live: ReadonlySet<string>): Block => {
  const f = (s: string) => md(s, live);
  if ("p" in b) return { ...b, p: f(b.p) };
  if ("h3" in b) return { ...b, h3: f(b.h3) };
  if ("note" in b) return { ...b, note: f(b.note) };
  if ("ul" in b) return { ...b, ul: b.ul.map(f) };
  if ("ol" in b) return { ...b, ol: b.ol.map(f) };
  return { ...b, table: { head: b.table.head.map(f), rows: b.table.rows.map((r) => r.map(f)) } };
};

/** A copy of the post whose links to guides that are not live yet are plain text. The post itself is not changed. */
export function withLiveLinks(p: Post, live: ReadonlySet<string>): Post {
  const f = (s: string) => md(s, live);
  return {
    ...p,
    answer: f(p.answer),
    sections: p.sections.map((s) => ({ ...s, h: f(s.h), body: s.body.map((b) => block(b, live)) })),
    mistakes: p.mistakes.map(f),
    faq: p.faq.map((q) => ({ ...q, a: f(q.a) })),
    ...(p.html ? { html: html(p.html, live) } : {}),
  };
}
