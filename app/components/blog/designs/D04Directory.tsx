import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Cover } from "../Cover";
import { BrandMark, TypeBadge } from "../bits";
import { BRANDS, POSTS, fmtDate, postUrl } from "~/lib/posts";

// 04 · A–Z brand directory — sticky brand index on the left, each brand's posts on the right.
const slug = (s: string) => `brand-${s.toLowerCase()}`;

export default function D04Directory() {
  const [active, setActive] = useState(BRANDS[0]?.name);
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.getAttribute("data-brand") || "")),
      { rootMargin: "-30% 0px -60% 0px" },
    );
    document.querySelectorAll("[data-brand]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="wrap grid grid-cols-1 gap-10 py-14 lg:grid-cols-[240px_1fr]">
      <aside className="lg:sticky lg:top-40 lg:self-start">
        <p className="mb-3 font-mono text-xs uppercase tracking-widest text-brand">Brands A–Z</p>
        <nav aria-label="Brands" className="no-scrollbar flex gap-2 overflow-x-auto lg:flex-col lg:gap-0.5">
          {BRANDS.map((b) => (
            <a
              key={b.name}
              href={`#${slug(b.name)}`}
              className={`flex flex-none items-center justify-between gap-6 rounded-xl px-3 py-2 font-medium transition ${active === b.name ? "bg-teal-950 text-white dark:bg-teal-700" : "text-muted hover:bg-soft hover:text-ink"}`}
            >
              {b.name}
              <span className={`font-mono text-xs ${active === b.name ? "text-teal-300" : "text-brand"}`}>{b.count}</span>
            </a>
          ))}
        </nav>
      </aside>

      <div className="space-y-16">
        {BRANDS.map((b) => (
          <section key={b.name} id={slug(b.name)} data-brand={b.name} className="scroll-mt-40">
            <div className="mb-6 flex items-center gap-4 border-b-2 border-ink pb-4">
              <BrandMark brand={b.name} className="h-14 w-14 text-lg" />
              <div>
                <h2 className="text-3xl font-bold tracking-tight">{b.name}</h2>
                <p className="text-sm text-muted">{b.count} {b.count === 1 ? "post" : "posts"}</p>
              </div>
            </div>
            <div className="divide-y divide-line">
              {POSTS.filter((p) => p.brand === b.name).map((p) => (
                <Link key={p.slug} to={postUrl(p)} className="group grid grid-cols-[96px_1fr] items-center gap-5 py-4 sm:grid-cols-[140px_1fr_auto]">
                  <span className="aspect-[4/3] overflow-hidden rounded-xl"><Cover kind={p.cover} label={p.title} className="transition group-hover:scale-105" /></span>
                  <span>
                    <TypeBadge type={p.type} />
                    <h3 className="mt-1.5 text-lg font-semibold leading-snug group-hover:text-brand">{p.title}</h3>
                    <p className="mt-1 line-clamp-1 text-sm text-muted">{p.excerpt}</p>
                  </span>
                  <span className="hidden text-right text-sm text-muted sm:block">{fmtDate(p.date)}<br />{p.read} min</span>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
