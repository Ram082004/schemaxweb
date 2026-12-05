import { Link } from "react-router";
import { Cover } from "../Cover";
import { TypeBadge } from "../bits";
import { POSTS, fmtDate, postUrl } from "~/lib/posts";

// 02 · Phone frames — every post is shown on a phone screen, like the app on a device.
export default function D02Phones() {
  return (
    <div className="relative overflow-hidden bg-gradient-to-b from-soft to-page py-14">
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full bg-teal-200/50 blur-3xl dark:bg-teal-800/30" />
      <div className="wrap relative grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-3 lg:grid-cols-4">
        {POSTS.slice(0, 12).map((p, i) => (
          <Link
            key={p.slug}
            to={postUrl(p)}
            className={`group block transition duration-500 hover:-translate-y-3 ${i % 2 ? "lg:translate-y-10" : ""}`}
          >
            <div className="relative mx-auto aspect-[9/18.5] w-full max-w-[250px] rounded-[2.6rem] bg-teal-950 p-2.5 shadow-[0_30px_60px_-20px_rgba(4,47,46,.45)] transition group-hover:shadow-[0_40px_80px_-20px_rgba(4,47,46,.6)] group-hover:[transform:rotate(-2deg)]">
              <div className="flex h-full flex-col overflow-hidden rounded-[2.1rem] bg-surface">
                <div className="relative h-[48%] overflow-hidden">
                  <Cover kind={p.cover} label={p.title} className="transition duration-700 group-hover:scale-110" />
                  <span className="absolute left-1/2 top-2 h-5 w-20 -translate-x-1/2 rounded-full bg-teal-950" />
                </div>
                <div className="flex flex-1 flex-col gap-2 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-brand">{p.brand}</span>
                    <TypeBadge type={p.type} className="!px-2 !text-[9px]" />
                  </div>
                  <h3 className="line-clamp-3 text-[15px] font-bold leading-snug">{p.title}</h3>
                  <p className="line-clamp-2 text-xs text-muted">{p.excerpt}</p>
                  <div className="mt-auto flex items-center justify-between border-t border-line pt-2 text-[11px] text-muted">
                    <span>{fmtDate(p.date, { day: "numeric", month: "short" })}</span>
                    <span className="font-semibold text-brand">Open →</span>
                  </div>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
