import { Link } from "react-router";
import { Cover } from "../Cover";
import { TypeBadge } from "../bits";
import { POSTS, fmtDate, postUrl } from "~/lib/posts";

// 03 · Board map — posts sit on a PCB like components. Hover or focus a part to see the post.
const SPOTS = [
  { x: 9, y: 14, w: 150, h: 96 },
  { x: 32, y: 10, w: 110, h: 70 },
  { x: 52, y: 16, w: 170, h: 110 },
  { x: 79, y: 12, w: 120, h: 80 },
  { x: 12, y: 52, w: 120, h: 120 },
  { x: 34, y: 46, w: 190, h: 90 },
  { x: 63, y: 54, w: 110, h: 110 },
  { x: 82, y: 50, w: 130, h: 80 },
  { x: 40, y: 76, w: 130, h: 70 },
  { x: 68, y: 80, w: 100, h: 60 },
];

export default function D03BoardMap() {
  const posts = POSTS.slice(0, SPOTS.length);
  return (
    <div className="bg-teal-950 py-14 text-white">
      <div className="wrap">
        <div className="pcb relative hidden aspect-[16/9] rounded-[2.5rem] border-2 border-teal-400/40 bg-[#0a2f2c] shadow-[inset_0_0_80px_rgba(0,0,0,.4)] md:block">
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 56.25" preserveAspectRatio="none" aria-hidden="true">
            <g fill="none" stroke="#fcd34d" strokeWidth=".25" strokeDasharray="1 .8" opacity=".55">
              {posts.slice(1).map((_, i) => {
                const a = SPOTS[i], b = SPOTS[i + 1];
                return <path key={i} d={`M${a.x + 4} ${a.y * 0.5625 + 3} H${(a.x + b.x) / 2 + 4} V${b.y * 0.5625 + 3} H${b.x + 4}`} />;
              })}
            </g>
          </svg>
          {posts.map((p, i) => {
            const s = SPOTS[i];
            const below = s.y < 50;
            return (
              <div key={p.slug} className="group absolute" style={{ left: `${s.x}%`, top: `${s.y}%` }}>
                <Link
                  to={postUrl(p)}
                  className="relative grid place-items-center rounded-lg border border-teal-200/50 bg-teal-900 font-mono text-xs text-teal-200 shadow-lg transition hover:border-amber-300 hover:bg-teal-800 hover:text-amber-200 focus-visible:border-amber-300"
                  style={{ width: s.w * 0.75, height: s.h * 0.75 }}
                >
                  <span className="text-center leading-tight">
                    <b className="block text-sm text-white">U{i + 1}</b>
                    {p.brand}
                  </span>
                  <span className="absolute -bottom-1 left-2 right-2 flex justify-between" aria-hidden="true">
                    {Array.from({ length: 6 }, (_, k) => <i key={k} className="h-1.5 w-1 rounded-sm bg-teal-300/70" />)}
                  </span>
                </Link>
                <div
                  className={`pointer-events-none absolute left-1/2 z-20 w-72 -translate-x-1/2 rounded-2xl bg-surface p-3 text-ink opacity-0 shadow-2xl transition duration-300 group-focus-within:opacity-100 group-hover:opacity-100 ${below ? "top-full mt-3" : "bottom-full mb-3"}`}
                >
                  <div className="aspect-[16/9] overflow-hidden rounded-xl"><Cover kind={p.cover} /></div>
                  <div className="p-2">
                    <TypeBadge type={p.type} />
                    <h3 className="mt-2 font-bold leading-snug">{p.title}</h3>
                    <p className="mt-1 text-xs text-muted">{fmtDate(p.date)} · {p.read} min read</p>
                  </div>
                </div>
              </div>
            );
          })}
          <span className="absolute bottom-5 right-6 font-mono text-xs text-teal-300/70">SCHEMAX-BLOG · REV A</span>
        </div>

        {/* Parts list under the board (and the only view on phones) */}
        <ol className="mt-10 grid grid-cols-1 gap-3 md:grid-cols-2">
          {posts.map((p, i) => (
            <li key={p.slug}>
              <Link to={postUrl(p)} className="flex items-center gap-4 rounded-2xl border border-teal-800 p-3 hover:border-teal-400 hover:bg-teal-900">
                <span className="w-10 font-mono text-sm text-amber-300">U{i + 1}</span>
                <span className="h-12 w-16 flex-none overflow-hidden rounded-lg"><Cover kind={p.cover} /></span>
                <span className="min-w-0">
                  <b className="block truncate font-semibold">{p.title}</b>
                  <span className="text-sm text-teal-300">{p.brand} · {fmtDate(p.date)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
