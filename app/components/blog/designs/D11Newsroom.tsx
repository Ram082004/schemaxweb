import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { Cover } from "../Cover";
import { BrandLabel, BrandMark, TypeBadge } from "../bits";
import { BRANDS, POSTS, fmtDate, postUrl, type Post } from "~/lib/posts";

// 11 · Newsroom A–Z — design 4 (A–Z brand directory) + design 5 (headline + ticker) merged.
// Top: dark headline with "On the bench" list and the New boards ticker.
// Below: A–Z letter bar, sticky brand rail with scroll-spy, brand desks (lead + rows), sticky Most read.

const id = (b: string) => `desk-${b.toLowerCase()}`;
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const STICKY = "top-[calc(var(--hd-h,106px)+64px)]"; // below the header + the preview switcher

export default function D11Newsroom() {
  const [lead, ...rest] = POSTS;
  const bench = rest.slice(0, 4);
  const updates = POSTS.filter((p) => p.type === "Update");
  const mostRead = [...POSTS].sort((a, b) => b.read - a.read).slice(0, 5);
  const byBrand = (b: string) => POSTS.filter((p) => p.brand === b);
  const firstOf = (L: string) => BRANDS.find((b) => b.name.toUpperCase().startsWith(L));

  const desks = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(BRANDS[0]?.name ?? "");
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.getAttribute("data-desk") || "")),
      { rootMargin: "-35% 0px -55% 0px" },
    );
    desks.current?.querySelectorAll("[data-desk]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div>
      {/* ───────── Headline band (from design 5) ───────── */}
      <section className="bg-teal-950 text-white">
        <div className="wrap grid gap-8 py-12 lg:grid-cols-[1.45fr_1fr] lg:gap-10">
          <Link to={postUrl(lead)} className="group relative block min-h-[380px] overflow-hidden rounded-[28px] ring-1 ring-teal-400/25">
            <Cover kind={lead.cover} label={lead.title} className="absolute inset-0 transition duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(4,47,46,.15)_0%,rgba(4,47,46,.6)_38%,rgba(4,47,46,.96)_72%)]" />
            <div className="absolute inset-x-0 bottom-0 p-6 md:p-9">
              <span className="rounded-full bg-amber-300 px-3 py-1 text-xs font-bold uppercase tracking-wider text-teal-950">Headline</span>
              <h2 className="mt-4 max-w-2xl text-3xl font-bold leading-[1.05] tracking-tight md:text-5xl">{lead.title}</h2>
              <p className="mt-3 max-w-xl text-teal-100 max-sm:line-clamp-2">{lead.excerpt}</p>
              <p className="mt-4 text-sm text-teal-300">{lead.brand} · {fmtDate(lead.date)} · {lead.read} min read</p>
            </div>
          </Link>

          <div>
            <h3 className="mb-2 flex items-center gap-2 font-mono text-xs uppercase tracking-[.2em] text-teal-300">
              <i className="pulse-dot h-2 w-2 rounded-full bg-amber-300" /> On the bench now
            </h3>
            <ol className="divide-y divide-teal-800">
              {bench.map((p, i) => (
                <li key={p.slug}>
                  <Link to={postUrl(p)} className="group grid grid-cols-[34px_1fr_84px] items-center gap-4 py-4">
                    <span className="font-mono text-sm text-teal-400">0{i + 1}</span>
                    <span>
                      <span className="text-[11px] font-semibold uppercase tracking-[.14em] text-teal-300">{p.brand} · {p.type}</span>
                      <b className="mt-0.5 block font-semibold leading-snug group-hover:text-amber-200">{p.title}</b>
                    </span>
                    <span className="aspect-[4/3] overflow-hidden rounded-lg ring-1 ring-teal-400/20"><Cover kind={p.cover} /></span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Ticker */}
        <div className="flex items-stretch border-y border-teal-800 bg-teal-900/60">
          <span className="z-10 flex-none bg-amber-300 px-4 py-3 text-xs font-bold uppercase tracking-wider text-teal-950 sm:px-5 sm:text-sm">New boards</span>
          <div className="ticker relative flex-1 overflow-hidden">
            <div className="ticker-track flex w-max gap-12 py-3 pl-8">
              {[...updates, ...updates].map((p, i) => (
                <Link key={i} to={postUrl(p)} className="whitespace-nowrap text-sm text-teal-100 hover:text-white" tabIndex={i >= updates.length ? -1 : 0} aria-hidden={i >= updates.length}>
                  <b className="mr-2 text-teal-300">●</b>{p.title}<span className="ml-2 text-teal-400">{fmtDate(p.date, { day: "numeric", month: "short" })}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ───────── A–Z letter bar ───────── */}
      <nav aria-label="Brands by letter" className="border-b border-line bg-soft">
        <div className="wrap no-scrollbar flex gap-1 overflow-x-auto py-3">
          {LETTERS.map((L) => {
            const b = firstOf(L);
            return b ? (
              <a key={L} href={`#${id(b.name)}`} className={`grid h-9 w-9 flex-none place-items-center rounded-lg font-mono text-sm font-semibold transition ${active.toUpperCase().startsWith(L) ? "bg-teal-950 text-teal-300 dark:bg-teal-700 dark:text-white" : "text-ink hover:bg-surface hover:text-brand"}`}>{L}</a>
            ) : (
              <span key={L} aria-hidden="true" className="grid h-9 w-9 flex-none place-items-center font-mono text-sm text-muted/40">{L}</span>
            );
          })}
        </div>
      </nav>

      {/* ───────── Directory (from design 4) + Most read (from design 5) ───────── */}
      <div className="wrap grid grid-cols-1 gap-10 py-12 lg:grid-cols-[210px_1fr] xl:grid-cols-[210px_1fr_270px]">
        {/* Brand rail: sticky column on desktop, sticky chip strip on phones */}
        <aside className={`sticky ${STICKY} z-30 -mx-4 self-start border-b border-line bg-page/95 px-4 py-2 backdrop-blur lg:mx-0 lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none`}>
          <p className="mb-3 hidden font-mono text-xs uppercase tracking-widest text-brand lg:block">Brand desks</p>
          <nav aria-label="Brands" className="no-scrollbar flex gap-1.5 overflow-x-auto lg:flex-col lg:gap-0.5">
            {BRANDS.map((b) => {
              const on = active === b.name;
              return (
                <a key={b.name} href={`#${id(b.name)}`} aria-current={on ? "true" : undefined}
                  className={`flex flex-none items-center justify-between gap-5 rounded-xl px-3 py-2 text-sm font-medium transition lg:text-base ${on ? "bg-teal-950 text-white dark:bg-teal-700" : "text-muted hover:bg-soft hover:text-ink"}`}>
                  {b.name}
                  <span className={`font-mono text-xs ${on ? "text-teal-300 dark:text-teal-100" : "text-brand"}`}>{b.count}</span>
                </a>
              );
            })}
          </nav>
        </aside>

        <div ref={desks} className="min-w-0 space-y-14">
          {BRANDS.map((b) => {
            const [top, ...more] = byBrand(b.name);
            return (
              <section key={b.name} id={id(b.name)} data-desk={b.name} className="scroll-mt-[calc(var(--hd-h,106px)+130px)] lg:scroll-mt-[calc(var(--hd-h,106px)+80px)]">
                <header className="mb-5 flex items-center gap-4 border-b-2 border-ink pb-4">
                  <BrandMark brand={b.name} className="h-12 w-12" />
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold tracking-tight md:text-3xl">{b.name}</h2>
                    <p className="text-sm text-muted">{b.count} {b.count === 1 ? "post" : "posts"} · latest {fmtDate(top.date, { day: "numeric", month: "short" })}</p>
                  </div>
                  <span aria-hidden="true" className="font-mono text-5xl font-extrabold text-brand-soft">{b.name[0]}</span>
                </header>
                <DeskLead p={top} />
                {more.length > 0 && (
                  <ul className="mt-3 divide-y divide-line">
                    {more.map((p) => (
                      <li key={p.slug}>
                        <Link to={postUrl(p)} className="group grid grid-cols-[72px_1fr_auto] items-center gap-4 py-3">
                          <span className="aspect-[4/3] overflow-hidden rounded-lg"><Cover kind={p.cover} /></span>
                          <span className="min-w-0">
                            <TypeBadge type={p.type} />
                            <b className="mt-1 block font-semibold leading-snug group-hover:text-brand">{p.title}</b>
                          </span>
                          <span className="text-right text-xs text-muted">{fmtDate(p.date, { day: "numeric", month: "short" })}<br />{p.read} min</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
        </div>

        {/* Most read: sticky on wide screens, after the desks otherwise */}
        <aside className="lg:col-start-2 xl:sticky xl:top-[calc(var(--hd-h,106px)+64px)] xl:col-start-auto xl:self-start">
          <div className="rounded-3xl border border-line bg-surface p-6">
            <h2 className="mb-4 border-b-2 border-ink pb-2 text-sm font-bold uppercase tracking-widest">Most read</h2>
            <ol className="space-y-5">
              {mostRead.map((p, i) => (
                <li key={p.slug}>
                  <Link to={postUrl(p)} className="group flex gap-4">
                    <span className="text-4xl font-extrabold leading-none text-teal-200 dark:text-teal-700">{i + 1}</span>
                    <span>
                      <b className="block font-semibold leading-snug group-hover:text-brand">{p.title}</b>
                      <span className="text-xs text-muted">{p.brand} · {p.read} min</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
          <div className="mt-4 rounded-3xl bg-teal-950 p-6 text-white">
            <p className="font-mono text-xs uppercase tracking-[.2em] text-teal-300">This week</p>
            <p className="mt-2 text-3xl font-bold">{updates.length} new boards</p>
            <p className="mt-1 text-sm text-teal-100">Added to the library. Open them in the app.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}

/** First post of a brand desk: wide card. */
function DeskLead({ p }: { p: Post }) {
  return (
    <Link to={postUrl(p)} className="group grid overflow-hidden rounded-2xl border border-line bg-surface transition hover:border-teal-400 hover:shadow-lift sm:grid-cols-[240px_1fr]">
      <span className="relative block aspect-[16/10] overflow-hidden sm:aspect-auto"><Cover kind={p.cover} label={p.title} className="absolute inset-0 transition duration-500 group-hover:scale-105" /></span>
      <span className="p-5">
        <span className="flex flex-wrap items-center gap-2"><BrandLabel brand={p.brand} /><TypeBadge type={p.type} /></span>
        <h3 className="mt-2 text-xl font-bold leading-snug group-hover:text-brand">{p.title}</h3>
        <p className="mt-1.5 line-clamp-2 text-sm text-muted">{p.excerpt}</p>
        <p className="mt-3 text-xs text-muted">{fmtDate(p.date)} · {p.read} min read</p>
      </span>
    </Link>
  );
}
