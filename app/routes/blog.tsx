import { useMemo, useState } from "react";
import type { Route } from "./+types/blog";
import { PageHead } from "~/components/PageHead";
import { CoverCard, MiniCard, SpotCard } from "~/components/blog/Cards";
import { CLUSTERS, CLUSTER_ORDER, type Cluster, type PostCard } from "~/content/meta";
import { POSTS, toCard } from "~/content/posts.server";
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

type Filter = "all" | Cluster | "hi";

export default function Blog({ loaderData }: Route.ComponentProps) {
  const { posts } = loaderData;
  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState("");

  const chips = useMemo(() => {
    const count = (f: Filter) => posts.filter((p) => (f === "hi" ? p.lang === "hi" : p.cluster === f)).length;
    const list: { f: Filter; label: string; n?: number }[] = [{ f: "all", label: "All" }];
    for (const c of CLUSTER_ORDER) if (count(c)) list.push({ f: c, label: CLUSTERS[c].name, n: count(c) });
    if (count("hi")) list.push({ f: "hi", label: "हिंदी", n: count("hi") });
    return list;
  }, [posts]);

  const shown = useMemo(() => {
    const words = q.toLowerCase().trim();
    return posts.filter(
      (p) =>
        (filter === "all" || (filter === "hi" ? p.lang === "hi" : p.cluster === filter)) &&
        (!words || `${p.title} ${p.description} ${CLUSTERS[p.cluster].name} ${p.tag}`.toLowerCase().includes(words)),
    );
  }, [posts, filter, q]);

  return (
    <>
      <PageHead
        eyebrow="Schemax Blog"
        title="Repair notes from the bench."
        lead="Guides on schematics and boardviews, diode readings, shorts, panic logs and UART, written for technicians and shown in Schemax."
      />
      <section className="pb-6 pt-7 min-[761px]:pt-9">
        <div className="wrap">
          <div className="mb-6 flex flex-wrap items-center gap-2.5">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter guides by topic">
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
              placeholder="Search guides…"
              aria-label="Search guides"
              className="min-h-11 w-full rounded-xl border border-line bg-surface px-4 text-ink outline-none transition placeholder:text-muted focus:border-teal-400 focus:shadow-[0_0_0_3px_rgba(45,212,191,.2)] sm:ml-auto sm:w-64"
            />
          </div>

          {shown.length ? <Design21 posts={shown} /> : (
            <p className="rounded-2xl border border-line bg-surface p-10 text-center text-muted">No guides found. Try another word or topic.</p>
          )}
        </div>
      </section>
    </>
  );
}

/** Spotlight (newest), "Start here" covers (pillar guides), then compact cards. */
function Design21({ posts }: { posts: PostCard[] }) {
  const [top, ...more] = posts;
  const pillars = more.length >= 4 ? more.filter((p) => p.pillar).slice(0, 3) : [];
  const covers = pillars.length >= 2 ? pillars : []; // one cover alone looks lost: it joins the grid
  const rest = more.filter((p) => !covers.includes(p));
  return (
    <div className="grid gap-9 min-[761px]:gap-11">
      <SpotCard p={top} />
      {covers.length > 0 && (
        <section aria-labelledby="start-here">
          <Head id="start-here" title="Start here" note={`${covers.length} core guides`} />
          <div className={`-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] min-[521px]:-mx-5 min-[521px]:px-5 lg:mx-0 lg:grid lg:gap-4 ${covers.length === 2 ? "lg:grid-cols-2" : "lg:grid-cols-3"} lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden`}>
            {covers.map((p, i) => <CoverCard key={p.path} p={p} n={i + 2} />)}
          </div>
        </section>
      )}
      {rest.length > 0 && (
        <section aria-labelledby="latest">
          <Head id="latest" title="Latest guides" note={`${rest.length} more`} />
          <div className="grid gap-2.5 min-[521px]:grid-cols-2 min-[521px]:gap-3.5 lg:grid-cols-4">
            {rest.map((p) => <MiniCard key={p.path} p={p} />)}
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
