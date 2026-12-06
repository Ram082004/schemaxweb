import { Link } from "react-router";
import { Cover } from "./Cover";
import { Icon } from "../Icon";
import { fmtDate, type PostCard } from "~/content/meta";
import { fmtCount, type Counts } from "~/content/stats";
import { uploadUrl } from "~/lib/site";

const lang = (p: PostCard) => (p.lang === "hi" ? "hi" : undefined);

/** Topic · date · badges. */
export function PostMeta({ p, tone = "brand", className = "" }: { p: PostCard; tone?: "brand" | "light"; className?: string }) {
  return (
    <div className={`flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] font-semibold uppercase tracking-[.1em] ${tone === "light" ? "text-teal-300" : "text-brand"} ${className}`}>
      <span>{p.topicName}</span>
      <span aria-hidden="true" className="opacity-50">/</span>
      <time dateTime={p.date}>{fmtDate(p.date)}</time>
      {p.pillar && <span className="rounded-md bg-teal-400/20 px-1.5 py-0.5 text-[10px] tracking-[.12em]">Pillar</span>}
      {p.lang === "hi" && <span className="rounded-md bg-amber-400/20 px-1.5 py-0.5 text-[10px] tracking-[.12em] text-amber-700 dark:text-amber-300">हिंदी</span>}
      {p.scheduled && <span className="rounded-md border border-dashed border-amber-500 px-1.5 py-0.5 text-[10px] tracking-[.12em] text-amber-700 dark:text-amber-300">Scheduled</span>}
    </div>
  );
}

/** "👁 1.2K  ♥ 34": views and likes of a post (nothing until the API has answered). */
export function Stats({ c, className = "" }: { c?: Counts | null; className?: string }) {
  if (!c) return null;
  return (
    <span className={`inline-flex items-center gap-2.5 tabular-nums ${className}`}>
      <span className="inline-flex items-center gap-1" title={`${c.views.toLocaleString("en-IN")} views`}>
        <Icon name="eye" className="h-3.5 w-3.5" />{fmtCount(c.views)}<span className="sr-only"> views</span>
      </span>
      <span className="inline-flex items-center gap-1" title={`${c.likes.toLocaleString("en-IN")} likes`}>
        <Icon name="heart" className="h-3.5 w-3.5" />{fmtCount(c.likes)}<span className="sr-only"> likes</span>
      </span>
    </span>
  );
}

function Art({ p, className = "" }: { p: PostCard; className?: string }) {
  return (
    <div className={`relative overflow-hidden ${className}`}>
      {p.image ? (
        // Decorative here: the card's title says what the post is about.
        <img src={uploadUrl(p.image.src)} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <Cover kind={p.cover} />
      )}
      <span className="absolute left-3 top-3 rounded-lg bg-[#021716]/60 px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-[.14em] text-white backdrop-blur-sm" lang={lang(p)}>
        {p.tag}
      </span>
    </div>
  );
}

const by = (p: PostCard) => `Schemax team · ${p.mins} min read`;

/** A post as a wide spotlight: one slide of the carousel at the top of /blog (Spotlight.tsx). */
export function SpotCard({ p, c, label = "Featured post", tabIndex }: { p: PostCard; c?: Counts | null; label?: string; tabIndex?: number }) {
  return (
    <Link
      to={p.path}
      prefetch="intent"
      tabIndex={tabIndex}
      className="group grid h-full overflow-hidden rounded-[26px] bg-[#0a3b38] text-white shadow-[0_30px_60px_-34px_rgba(4,47,46,.7)] transition duration-300 hover:-translate-y-1 lg:grid-cols-[1.1fr_1fr]"
    >
      <Art p={p} className="min-h-[200px] sm:min-h-[260px] lg:min-h-[340px]" />
      <div className="self-center p-6 sm:p-8 lg:p-10">
        <span className="mb-4 inline-block rounded-full bg-teal-400 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[.14em] text-teal-950">{label}</span>
        <PostMeta p={p} tone="light" />
        <h2 className="mt-3 line-clamp-3 text-[1.6rem] font-bold leading-[1.12] tracking-tight sm:text-[2.05rem]" lang={lang(p)}>{p.title}</h2>
        <p className="mt-3 line-clamp-3 text-teal-100/85" lang={lang(p)}>{p.description}</p>
        <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-teal-200/70">
          <span>{by(p)}</span>
          <Stats c={c} />
        </p>
        <span className="mt-5 inline-flex items-center gap-2 rounded-xl bg-teal-400 px-4 py-2.5 text-[.95rem] font-semibold text-teal-950 transition group-hover:bg-teal-300">
          Read the post <span aria-hidden="true" className="transition group-hover:translate-x-0.5">→</span>
        </span>
      </div>
    </Link>
  );
}

/** "Start here" magazine covers. */
export function CoverCard({ p, n, c }: { p: PostCard; n: number; c?: Counts | null }) {
  return (
    <Link
      to={p.path}
      prefetch="intent"
      className="group relative block min-h-[380px] shrink-0 basis-[82%] snap-start overflow-hidden rounded-[22px] bg-[#042f2e] text-white transition duration-300 hover:-translate-y-1 sm:basis-[46%] lg:min-h-[410px] lg:basis-auto"
    >
      <Art p={p} className="absolute inset-x-0 top-0 h-[56%] [mask-image:linear-gradient(#000_55%,transparent)]" />
      <span aria-hidden="true" className="absolute right-5 top-3 text-5xl font-extrabold text-white/30">{String(n).padStart(2, "0")}</span>
      <div className="absolute inset-x-0 bottom-0 bg-[linear-gradient(transparent,#042f2e_30%)] p-6 pt-14">
        <PostMeta p={p} tone="light" />
        <h3 className="mt-2 line-clamp-3 text-[1.35rem] font-bold leading-[1.15] tracking-tight lg:text-[1.5rem]" lang={lang(p)}>{p.title}</h3>
        <p className="mt-2 line-clamp-2 text-[.93rem] text-teal-100/80" lang={lang(p)}>{p.description}</p>
        <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[.82rem] text-teal-200/70">
          <span>{by(p)}</span>
          <Stats c={c} />
        </p>
      </div>
    </Link>
  );
}

/** Compact cards (a row on phones). */
export function MiniCard({ p, c }: { p: PostCard; c?: Counts | null }) {
  return (
    <Link
      to={p.path}
      prefetch="intent"
      className="group grid grid-cols-[104px_1fr] overflow-hidden rounded-[18px] border border-line bg-surface transition duration-300 hover:-translate-y-0.5 hover:border-teal-400/60 hover:shadow-[0_16px_32px_-20px_rgb(var(--sx-shadow)/.45)] min-[521px]:flex min-[521px]:flex-col"
    >
      <Art p={p} className="h-full min-h-[112px] min-[521px]:h-32 [&>span]:hidden min-[521px]:[&>span]:inline-block" />
      <div className="flex flex-1 flex-col p-3.5 min-[521px]:p-4">
        <PostMeta p={p} />
        <h3 className="mt-1.5 line-clamp-3 text-[.98rem] font-semibold leading-snug text-ink group-hover:text-brand min-[521px]:text-[1.02rem]" lang={lang(p)}>{p.title}</h3>
        <p className="mt-1.5 line-clamp-2 text-[.88rem] text-muted max-[520px]:hidden" lang={lang(p)}>{p.description}</p>
        <p className="mt-auto flex items-center justify-between gap-2 pt-3 text-[.8rem] text-muted">
          <span className="text-brand">{p.mins} min read</span>
          {c ? <Stats c={c} /> : <span>Schemax team</span>}
        </p>
      </div>
    </Link>
  );
}
