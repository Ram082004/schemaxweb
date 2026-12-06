import { useEffect, useMemo, useState } from "react";
import type { Route } from "./+types/blog";
import { PageHead } from "~/components/PageHead";
import { CoverCard, MiniCard } from "~/components/blog/Cards";
import { Spotlight } from "~/components/blog/Spotlight";
import { CLUSTERS, CLUSTER_ORDER, type PostCard } from "~/content/meta";
import { POSTS, toCard } from "~/content/posts.server";
import { liveCards } from "~/content/db-map";
import { countsOf, useAllCounts, type Counts } from "~/content/stats";
import { SITE, absUrl, seo } from "~/lib/site";

// Runs at build time: the page is pre-rendered with every live guide in its HTML.
export function loader() {
  return { posts: POSTS.map(toCard) };
}

const DESC = "Repair guides for mobile technicians: reading schematics and boardviews, diode readings, finding shorts, iPhone panic logs and UART, in English and Hindi.";

export const meta: Route.MetaFunction = ({ loaderData }) =>
  seo({
    title: "Blog: mobile repair guides",
    description: DESC,
    path: "/blog",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "Blog",
      name: `${SITE.name} Blog`,
      url: absUrl("/blog"),
      publisher: { "@id": `${SITE.url}/#org` },
      blogPost: (loaderData?.posts ?? []).map((p) => ({ "@type": "BlogPosting", headline: p.title, url: absUrl(p.path), datePublished: p.date, inLanguage: p.lang === "hi" ? "hi-IN" : "en-IN" })),
    },
  });

/** "all", "hi", or a topic key (a guide topic, or "cat:<category>" for posts written in the admin). */
type Filter = string;

export default function Blog({ loaderData }: Route.ComponentProps) {
  const posts = useLivePosts(loaderData.posts);
  const counts = useAllCounts();
  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState("");

  const chips = useMemo(() => {
    const count = (f: Filter) => posts.filter((p) => (f === "hi" ? p.lang === "hi" : p.topic === f)).length;
    const list: { f: Filter; label: string; n?: number }[] = [{ f: "all", label: "All" }];
    // Guide topics in learning order, then the admin categories in the order they first appear.
    const topics = [...CLUSTER_ORDER.map((c) => ({ key: c as string, name: CLUSTERS[c].name }))];
    for (const p of posts) if (!topics.some((t) => t.key === p.topic)) topics.push({ key: p.topic, name: p.topicName });
    for (const t of topics) if (count(t.key)) list.push({ f: t.key, label: t.name, n: count(t.key) });
    if (count("hi")) list.push({ f: "hi", label: "हिंदी", n: count("hi") });
    return list;
  }, [posts]);

  const shown = useMemo(() => {
    const words = q.toLowerCase().trim();
    return posts.filter(
      (p) =>
        (filter === "all" || (filter === "hi" ? p.lang === "hi" : p.topic === filter)) &&
        (!words || `${p.title} ${p.description} ${p.topicName} ${p.tag}`.toLowerCase().includes(words)),
    );
  }, [posts, filter, q]);

  return (
    <>
      <PageHead
        compact
        eyebrow="Schemax Blog"
        title="Learn to find faults and fix boards faster."
        lead="Step-by-step posts for mobile and laptop technicians, from reading schematics to tracing shorts."
      />
      <section className="pb-6 pt-7 min-[761px]:pt-9">
        <div className="wrap">
          <div className="mb-6 flex flex-wrap items-center gap-2.5">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter posts by topic">
              {chips.map((c) => (
                <button
                  key={c.f}
                  type="button"
                  aria-pressed={filter === c.f}
                  onClick={() => setFilter(c.f)}
                  lang={c.f === "hi" ? "hi" : undefined}
                  className={`min-h-10 rounded-full border px-4 text-[.88rem] font-medium transition ${
                    filter === c.f ? "border-deep bg-deep text-on-deep" : "border-line bg-surface text-muted hover:border-teal-400 hover:text-ink"
                  }`}
                >
                  {c.label}
                  {c.n !== undefined && <span className="ml-1 opacity-60">{c.n}</span>}
                </button>
              ))}
            </div>
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search posts…"
              aria-label="Search posts"
              className="min-h-11 w-full rounded-xl border border-line bg-surface px-4 text-ink outline-none transition placeholder:text-muted focus:border-teal-400 focus:shadow-[0_0_0_3px_rgba(45,212,191,.2)] sm:ml-auto sm:w-64"
            />
          </div>

          {shown.length ? <Design21 posts={shown} counts={counts} /> : (
            <p className="rounded-2xl border border-line bg-surface p-10 text-center text-muted">No posts found. Try another word or topic.</p>
          )}
        </div>
      </section>
    </>
  );
}

/**
 * The guides in the build, brought up to date in the browser: the admin's posts are taken from the API as they
 * are now (new ones added, edited ones changed, unpublished ones left out). Without the API the build's list stays.
 */
function useLivePosts(built: PostCard[]) {
  const [posts, setPosts] = useState(built);
  useEffect(() => {
    let off = false;
    liveCards().then((live) => {
      if (off || !live) return;
      // Guide files stay; an admin post with the same address as a guide file replaces it (as in the build).
      const livePaths = new Set(live.map((p) => p.path));
      const files = built.filter((p) => !p.topic.startsWith("cat:") && !livePaths.has(p.path));
      const next = [...live, ...files].sort((a, b) => (a.scheduled === b.scheduled ? b.date.localeCompare(a.date) : a.scheduled ? 1 : -1));
      if (JSON.stringify(next) !== JSON.stringify(built)) setPosts(next); // newest first; same-day guides keep their order
    });
    return () => {
      off = true;
    };
  }, [built]);
  return posts;
}

/**
 * Spotlight carousel (random posts), "Start here" covers (pillar guides), then every other post as compact cards.
 * With a single post there is only the spotlight.
 */
function Design21({ posts, counts }: { posts: PostCard[]; counts: Record<string, Counts> | null }) {
  const pillars = posts.length >= 5 ? posts.filter((p) => p.pillar).slice(0, 3) : [];
  const covers = pillars.length >= 2 ? pillars : []; // one cover alone looks lost: it joins the grid
  const rest = posts.length > 1 ? posts.filter((p) => !covers.includes(p)) : [];
  return (
    <div className="grid gap-9 min-[761px]:gap-11">
      <Spotlight posts={posts} counts={counts} />
      {covers.length > 0 && (
        <section aria-labelledby="start-here">
          <Head id="start-here" title="Start here" note={`${covers.length} core guides`} />
          <div className={`-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] min-[521px]:-mx-5 min-[521px]:px-5 lg:mx-0 lg:grid lg:gap-4 ${covers.length === 2 ? "lg:grid-cols-2" : "lg:grid-cols-3"} lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden`}>
            {covers.map((p, i) => <CoverCard key={p.path} p={p} n={i + 1} c={countsOf(counts, p.slug)} />)}
          </div>
        </section>
      )}
      {rest.length > 0 && (
        <section aria-labelledby="latest">
          <Head id="latest" title="All posts" note={`${rest.length} ${rest.length === 1 ? "post" : "posts"}`} />
          <div className="grid gap-2.5 min-[521px]:grid-cols-2 min-[521px]:gap-3.5 lg:grid-cols-4">
            {rest.map((p) => <MiniCard key={p.path} p={p} c={countsOf(counts, p.slug)} />)}
          </div>
        </section>
      )}
    </div>
  );
}

function Head({ id, title, note }: { id: string; title: string; note: string }) {
  return (
    <div className="mb-4 flex items-baseline justify-between gap-4">
      <h2 id={id} className="text-[1.35rem] font-bold tracking-tight text-ink">{title}</h2>
      <span className="font-mono text-[11px] uppercase tracking-[.12em] text-muted">{note}</span>
    </div>
  );
}
