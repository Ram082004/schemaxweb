import { useRef } from "react";
import { Link } from "react-router";
import { Cover } from "../Cover";
import { BrandLabel, TypeBadge } from "../bits";
import { POSTS, fmtDate, postUrl, type Post } from "~/lib/posts";

// 01 · Brand shelves — a featured post, then one sideways rail per brand (streaming-app style).
function Rail({ title, posts }: { title: string; posts: Post[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const go = (d: number) => ref.current?.scrollBy({ left: d * ref.current.clientWidth * 0.8, behavior: "smooth" });
  return (
    <section className="py-6">
      <div className="wrap mb-4 flex items-end justify-between">
        <h2 className="text-2xl font-bold tracking-tight">
          {title} <span className="text-base font-medium text-muted">· {posts.length} posts</span>
        </h2>
        <div className="flex gap-2">
          <button type="button" onClick={() => go(-1)} aria-label={`Scroll ${title} left`} className="grid h-10 w-10 place-items-center rounded-full border border-line hover:bg-teal-950 hover:text-white">←</button>
          <button type="button" onClick={() => go(1)} aria-label={`Scroll ${title} right`} className="grid h-10 w-10 place-items-center rounded-full border border-line hover:bg-teal-950 hover:text-white">→</button>
        </div>
      </div>
      <div ref={ref} className="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto px-[max(24px,calc((100vw-1200px)/2+24px))] pb-4 [scroll-padding-inline:max(24px,calc((100vw-1200px)/2+24px))]">
        {posts.map((p) => (
          <Link key={p.slug} to={postUrl(p)} className="group w-[300px] flex-none snap-start">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
              <Cover kind={p.cover} label={p.title} className="transition duration-500 group-hover:scale-105" />
              <TypeBadge type={p.type} className="absolute left-3 top-3" />
            </div>
            <h3 className="mt-3 line-clamp-2 text-lg font-semibold leading-snug group-hover:text-brand">{p.title}</h3>
            <p className="mt-1 text-sm text-muted">{fmtDate(p.date)} · {p.read} min</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default function D01Shelves() {
  const [lead] = POSTS;
  const shelves = [
    { title: "Latest", posts: POSTS.slice(0, 8) },
    { title: "App guides", posts: POSTS.filter((p) => p.brand === "Schemax") },
    { title: "New boardviews", posts: POSTS.filter((p) => p.type === "Update" || p.type === "Boardview") },
    { title: "Repair guides", posts: POSTS.filter((p) => p.type === "Guide" && p.brand !== "Schemax") },
  ];
  return (
    <div className="pb-16">
      <div className="wrap py-10">
        <Link to={postUrl(lead)} className="group relative grid overflow-hidden rounded-[2rem] bg-teal-950 text-white md:grid-cols-2">
          <div className="flex flex-col justify-center gap-4 p-8 md:p-14">
            <BrandLabel brand={`Featured · ${lead.brand}`} className="!text-teal-300" />
            <h2 className="text-3xl font-bold leading-tight tracking-tight md:text-5xl">{lead.title}</h2>
            <p className="text-lg text-teal-100">{lead.excerpt}</p>
            <span className="btn btn-primary mt-2 self-start">Read the post →</span>
          </div>
          <div className="aspect-[4/3] md:aspect-auto">
            <Cover kind={lead.cover} label={lead.title} className="transition duration-700 group-hover:scale-105" />
          </div>
        </Link>
      </div>
      {shelves.map((s) => (
        <Rail key={s.title} {...s} />
      ))}
    </div>
  );
}
