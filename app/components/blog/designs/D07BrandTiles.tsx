import { useState } from "react";
import { Link } from "react-router";
import { Cover } from "../Cover";
import { TypeBadge } from "../bits";
import { BRANDS, POSTS, fmtDate, postUrl } from "~/lib/posts";

// 07 · Brand tiles first — pick a brand tile, its posts appear below.
export default function D07BrandTiles() {
  const [brand, setBrand] = useState("All");
  const list = brand === "All" ? POSTS : POSTS.filter((p) => p.brand === brand);
  const tiles = [{ name: "All", count: POSTS.length }, ...BRANDS];

  return (
    <div className="py-14">
      <div className="wrap">
        <div role="tablist" aria-label="Brands" className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {tiles.map((b) => {
            const on = brand === b.name;
            return (
              <button
                key={b.name}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setBrand(b.name)}
                className={`group relative flex aspect-[5/4] flex-col justify-between overflow-hidden rounded-3xl border p-4 text-left transition duration-300 ${on ? "border-teal-950 bg-teal-950 text-white dark:border-teal-700 dark:bg-teal-700 shadow-xl" : "border-line bg-surface hover:-translate-y-1 hover:border-teal-400"}`}
              >
                <span className={`text-4xl font-extrabold tracking-tighter ${on ? "text-teal-300" : "text-teal-100 group-hover:text-teal-200 dark:text-teal-800 dark:group-hover:text-teal-700"}`}>{b.name.slice(0, 2)}</span>
                <span>
                  <b className="block font-semibold">{b.name}</b>
                  <span className={`text-xs ${on ? "text-teal-300" : "text-muted"}`}>{b.count} {b.count === 1 ? "post" : "posts"}</span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-12 flex items-end justify-between border-b border-line pb-4">
          <h2 className="text-3xl font-bold tracking-tight">{brand === "All" ? "All posts" : brand}</h2>
          <span className="font-mono text-sm text-brand">{list.length} results</span>
        </div>

        <div key={brand} className="fade-in mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((p) => (
            <Link key={p.slug} to={postUrl(p)} className="group overflow-hidden rounded-3xl border border-line bg-surface transition hover:-translate-y-1 hover:shadow-xl hover:shadow-teal-950/10">
              <div className="aspect-[16/10] overflow-hidden"><Cover kind={p.cover} label={p.title} className="transition duration-500 group-hover:scale-105" /></div>
              <div className="p-5">
                <TypeBadge type={p.type} />
                <h3 className="mt-2 text-lg font-bold leading-snug group-hover:text-brand">{p.title}</h3>
                <p className="mt-2 line-clamp-2 text-sm text-muted">{p.excerpt}</p>
                <p className="mt-4 text-xs text-muted">{p.brand} · {fmtDate(p.date)}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
