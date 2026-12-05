import { Link } from "react-router";
import { Cover } from "../Cover";
import { BrandLabel, TypeBadge } from "../bits";
import { POSTS, fmtDate, postUrl } from "~/lib/posts";

// 05 · Headline + ticker — dark lead story, a scrolling "new boards" ticker, then a news grid with a "most read" column.
export default function D05Ticker() {
  const [lead, ...rest] = POSTS;
  const updates = POSTS.filter((p) => p.type === "Update");
  const mostRead = [...POSTS].sort((a, b) => b.read - a.read).slice(0, 5);
  return (
    <div>
      <section className="bg-teal-950 text-white">
        <Link to={postUrl(lead)} className="wrap group grid items-center gap-10 py-14 md:grid-cols-[1.1fr_1fr]">
          <div>
            <span className="rounded-full bg-amber-300 px-3 py-1 text-xs font-bold uppercase tracking-wider text-teal-950">Headline</span>
            <h2 className="mt-5 text-4xl font-bold leading-[1.05] tracking-tight md:text-6xl">{lead.title}</h2>
            <p className="mt-5 max-w-lg text-lg text-teal-100">{lead.excerpt}</p>
            <p className="mt-6 text-sm text-teal-300">{lead.brand} · {fmtDate(lead.date)} · {lead.read} min read</p>
          </div>
          <div className="aspect-[4/3] overflow-hidden rounded-3xl ring-1 ring-teal-400/30">
            <Cover kind={lead.cover} label={lead.title} className="transition duration-700 group-hover:scale-105" />
          </div>
        </Link>
        <div className="flex items-stretch border-y border-teal-800 bg-teal-900/60">
          <span className="z-10 flex-none bg-amber-300 px-5 py-3 text-sm font-bold uppercase tracking-wider text-teal-950">New boards</span>
          <div className="ticker relative flex-1 overflow-hidden">
            <div className="ticker-track flex w-max gap-12 py-3 pl-8">
              {[...updates, ...updates].map((p, i) => (
                <Link key={i} to={postUrl(p)} className="whitespace-nowrap text-sm text-teal-100 hover:text-white" tabIndex={i >= updates.length ? -1 : 0} aria-hidden={i >= updates.length}>
                  <b className="mr-2 text-teal-300">●</b>{p.title}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="wrap grid grid-cols-1 gap-12 py-14 lg:grid-cols-[1fr_300px]">
        <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
          {rest.slice(0, 9).map((p) => (
            <Link key={p.slug} to={postUrl(p)} className="group">
              <div className="aspect-[16/10] overflow-hidden rounded-2xl"><Cover kind={p.cover} label={p.title} className="transition duration-500 group-hover:scale-105" /></div>
              <div className="mt-3 flex items-center gap-2"><BrandLabel brand={p.brand} /><TypeBadge type={p.type} /></div>
              <h3 className="mt-2 text-lg font-bold leading-snug group-hover:text-brand">{p.title}</h3>
              <p className="mt-1 text-sm text-muted">{fmtDate(p.date)}</p>
            </Link>
          ))}
        </div>
        <aside className="lg:border-l lg:border-line lg:pl-8">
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
        </aside>
      </section>
    </div>
  );
}
