import { Link } from "react-router";
import { Cover } from "../Cover";
import { POSTS, fmtDate, postUrl } from "~/lib/posts";

// 06 · Pinboard — photo cards pinned on a repair-bench mat; they straighten up on hover.
const TILT = [-3, 2, -1.5, 3, -2.5, 1.5, -1, 2.5, -3, 1, -2, 3];
const PIN = ["bg-rose-500", "bg-amber-400", "bg-teal-400", "bg-blue-500"];

export default function D06Pinboard() {
  return (
    <div className="bench-mat py-16">
      <div className="wrap">
        <div className="mb-10 inline-block -rotate-2 rounded-md bg-amber-200 px-5 py-3 font-mono text-sm text-teal-950 shadow-lg">
          ★ On the bench this week: {POSTS.length} notes
        </div>
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {POSTS.slice(0, 12).map((p, i) => (
            <Link
              key={p.slug}
              to={postUrl(p)}
              style={{ ["--tilt" as string]: `${TILT[i % TILT.length]}deg` }}
              className="group relative block rotate-[var(--tilt)] bg-surface p-3 pb-5 shadow-[0_18px_30px_-10px_rgba(0,0,0,.5)] transition duration-300 hover:z-10 hover:rotate-0 hover:scale-105"
            >
              <span className={`absolute -top-2.5 left-1/2 h-5 w-5 -translate-x-1/2 rounded-full ${PIN[i % PIN.length]} shadow-[0_3px_4px_rgba(0,0,0,.4)] ring-2 ring-white/60`} aria-hidden="true" />
              <div className="aspect-square overflow-hidden"><Cover kind={p.cover} label={p.title} /></div>
              <p className="mt-3 font-mono text-[11px] uppercase tracking-wider text-brand">{p.brand} · {fmtDate(p.date, { day: "numeric", month: "short" })}</p>
              <h3 className="mt-1 text-[17px] font-bold leading-snug">{p.title}</h3>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
