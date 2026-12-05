import { Link } from "react-router";
import { Cover } from "../Cover";
import { TypeBadge } from "../bits";
import { POSTS, fmtDate, postUrl, type Post } from "~/lib/posts";

// 08 · Daily log — posts grouped by day like a changelog, with a week strip on top.
export default function D08DailyLog() {
  const days = Object.entries(
    POSTS.reduce<Record<string, Post[]>>((acc, p) => ((acc[p.date] ||= []).push(p), acc), {}),
  ).sort(([a], [b]) => b.localeCompare(a));

  return (
    <div className="py-14">
      <div className="wrap">
        <div className="no-scrollbar mb-12 flex gap-2 overflow-x-auto rounded-3xl bg-teal-950 p-3">
          {days.map(([d, ps]) => (
            <a key={d} href={`#day-${d}`} className="flex w-20 flex-none flex-col items-center rounded-2xl py-3 text-teal-100 transition hover:bg-teal-800">
              <span className="text-[11px] uppercase tracking-wider text-teal-300">{fmtDate(d, { weekday: "short" })}</span>
              <span className="text-2xl font-bold text-white">{fmtDate(d, { day: "numeric" })}</span>
              <span className="mt-1 flex gap-1">{ps.map((_, i) => <i key={i} className="h-1.5 w-1.5 rounded-full bg-teal-400" />)}</span>
            </a>
          ))}
        </div>

        <div className="relative">
          <div aria-hidden="true" className="absolute bottom-0 left-[7px] top-2 w-px bg-line md:left-[187px]" />
          {days.map(([d, ps]) => (
            <section key={d} id={`day-${d}`} className="relative scroll-mt-40 pb-12 md:grid md:grid-cols-[180px_1fr] md:gap-10">
              <div className="mb-4 pl-8 md:sticky md:top-40 md:mb-0 md:self-start md:pl-0 md:text-right">
                <span aria-hidden="true" className="absolute left-0 top-2 h-[15px] w-[15px] rounded-full border-4 border-teal-500 bg-surface md:left-[180px]" />
                <p className="text-sm font-semibold uppercase tracking-wider text-brand">{fmtDate(d, { weekday: "long" })}</p>
                <p className="text-2xl font-bold">{fmtDate(d, { day: "numeric", month: "long" })}</p>
                <p className="text-sm text-muted">{ps.length} {ps.length === 1 ? "entry" : "entries"}</p>
              </div>
              <div className="space-y-4 pl-8 md:pl-0">
                {ps.map((p) => (
                  <Link key={p.slug} to={postUrl(p)} className="group grid grid-cols-[88px_1fr] gap-4 rounded-2xl border border-line bg-surface p-3 transition hover:border-teal-400 hover:shadow-lg sm:grid-cols-[150px_1fr]">
                    <span className="aspect-[4/3] overflow-hidden rounded-xl"><Cover kind={p.cover} label={p.title} /></span>
                    <span className="py-1">
                      <span className="flex flex-wrap items-center gap-2"><TypeBadge type={p.type} /><span className="text-xs font-semibold text-brand">{p.brand}</span></span>
                      <h3 className="mt-2 font-bold leading-snug group-hover:text-brand sm:text-lg">{p.title}</h3>
                      <p className="mt-1 hidden text-sm text-muted sm:line-clamp-2">{p.excerpt}</p>
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
