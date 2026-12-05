import { Link } from "react-router";
import { Cover } from "../Cover";
import { BrandLabel, TypeBadge } from "../bits";
import { POSTS, fmtDate, postUrl } from "~/lib/posts";

// 10 · Zig-zag rows — full-width rows with slanted images, alternating sides, oversized numbers.
export default function D10ZigZag() {
  return (
    <div className="mt-10 border-t border-line">
      {POSTS.slice(0, 6).map((p, i) => {
        const flip = i % 2 === 1;
        return (
          <Link
            key={p.slug}
            to={postUrl(p)}
            className={`group relative grid min-h-[420px] overflow-hidden md:grid-cols-2 ${flip ? "bg-soft" : "bg-surface"}`}
          >
            <div
              className={`relative h-64 md:h-auto ${flip ? "md:order-2 md:[clip-path:polygon(12%_0,100%_0,100%_100%,0_100%)]" : "md:[clip-path:polygon(0_0,100%_0,88%_100%,0_100%)]"}`}
            >
              <Cover kind={p.cover} label={p.title} className="absolute inset-0 transition duration-700 group-hover:scale-105" />
            </div>
            <div className={`relative flex flex-col justify-center gap-4 px-6 py-12 md:px-16 ${flip ? "md:order-1 md:items-end md:text-right" : ""}`}>
              <span aria-hidden="true" className="pointer-events-none text-7xl font-extrabold leading-none text-transparent [-webkit-text-stroke:2px_var(--color-teal-300)] md:text-8xl">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="relative flex items-center gap-3"><BrandLabel brand={p.brand} /><TypeBadge type={p.type} /></span>
              <h2 className="relative max-w-lg text-3xl font-bold leading-tight tracking-tight md:text-4xl">{p.title}</h2>
              <p className="relative max-w-md text-lg text-muted">{p.excerpt}</p>
              <span className="relative text-sm text-muted">{fmtDate(p.date)} · {p.read} min read</span>
              <span className="relative inline-flex items-center gap-2 font-semibold text-brand">
                Read the post <span className="transition group-hover:translate-x-1">→</span>
              </span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
