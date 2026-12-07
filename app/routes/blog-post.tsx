import { useEffect, useState } from "react";
import { data, Link, useNavigate } from "react-router";
import type { Route } from "./+types/blog-post";
import { MiniCard } from "~/components/blog/Cards";
import { Blocks, Inline } from "~/components/blog/Rich";
import { Icon } from "~/components/Icon";
import { fmtDate, postPath, topicOf } from "~/content/meta";
import { LIVE_PATHS, POSTS, findPost, readMins, related, toCard } from "~/content/posts.server";
import { withLiveLinks } from "~/content/live-links";
import { livePost, minsOf, textOf } from "~/content/db-map";
import { fmtCount, usePostStats } from "~/content/stats";
import type { Post } from "~/content/types";
import { ogImage } from "~/content/og.server";
import { PLANS, SITE, absUrl, seo } from "~/lib/site";

// One guide. English at /blog/<slug>/, Hindi at /hi/blog/<slug>/. Runs at build time (pre-rendered).
export function loader({ params }: Route.LoaderArgs) {
  // Stand-in address for builds with no live post yet (react-router.config.ts): a noindex page that sends
  // visitors on to /blog/. (A pre-rendered redirect is not possible without a server.)
  if (params.slug === "no-guides-yet") return { none: true as const };
  if (params.lang && params.lang !== "hi") throw data(null, { status: 404 });
  const post = findPost(params.slug, params.lang === "hi" ? "hi" : "en");
  if (!post) throw data(null, { status: 404 });
  const twin = post.alternate ? POSTS.find((p) => p.slug === post.alternate && p.lang !== post.lang) : undefined;
  const line = POSTS.filter((p) => p.lang === post.lang); // newest first
  const i = line.indexOf(post);
  return {
    // Links to guides that go live later are plain text until then (no 404s).
    post: withLiveLinks(post, LIVE_PATHS),
    // An admin post is refreshed from the API in the browser; it needs the same list so it cannot bring such a link back.
    live: post.html ? [...LIVE_PATHS] : null,
    mins: readMins(post),
    // Share picture: the uploaded cover of an admin post, else public/blog/og/<slug>.png, else the default.
    image: post.image?.src ?? ogImage(post.slug),
    twin: twin ? { path: postPath(twin), title: twin.title, lang: twin.lang } : null,
    newer: i > 0 ? toCard(line[i - 1]) : null,
    older: i < line.length - 1 ? toCard(line[i + 1]) : null,
    related: related(post).map(toCard),
  };
}

/**
 * In the browser. A page from the build uses its saved data. A post published in the admin after the last
 * build has no saved data: it is loaded from the blog API instead (the server sends such addresses to the
 * SPA page, see .htaccess), so it shows at once. The next build makes it a full page for search engines.
 */
export async function clientLoader({ params, serverLoader }: Route.ClientLoaderArgs) {
  try {
    return await serverLoader();
  } catch (e) {
    const lang = params.lang === "hi" ? "hi" : "en";
    const post = params.lang && params.lang !== "hi" ? null : await livePost(params.slug, lang);
    if (!post) throw e;
    return {
      post,
      mins: minsOf(`${post.answer} ${textOf(post.html ?? "")}`.split(" ").length, lang),
      image: post.image?.src ?? SITE.ogImage,
      live: null,
      twin: null,
      newer: null,
      older: null,
      related: [],
    } satisfies Awaited<ReturnType<typeof loader>>;
  }
}

/**
 * A post written in the admin as it is now: the page from the build shows the post as it was at build time, so
 * after the page loads the current version is asked from the API and shown if it was changed since.
 */
function useFreshPost(built: Post, builtMins: number, live: string[] | null) {
  const [fresh, setFresh] = useState<{ post: Post; mins: number } | null>(null);
  useEffect(() => {
    setFresh(null);
    if (!built.html) return; // a guide file: it changes only with a build
    let off = false;
    livePost(built.slug, built.lang).then((now) => {
      const p = now && live ? withLiveLinks(now, new Set(live)) : now;
      if (!off && p && JSON.stringify(p) !== JSON.stringify(built)) {
        setFresh({ post: p, mins: minsOf(`${p.answer} ${textOf(p.html ?? "")}`.split(" ").length, p.lang) });
      }
    });
    return () => {
      off = true;
    };
  }, [built, live]);
  return fresh ?? { post: built, mins: builtMins };
}

/** Shown while a post that is not in the build yet loads. */
export function HydrateFallback() {
  return (
    <div className="wrap grid min-h-[50vh] place-items-center py-20 text-muted" role="status">
      <span className="flex items-center gap-3">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-teal-400 border-t-transparent" aria-hidden="true" />
        Loading the guide…
      </span>
    </div>
  );
}

const T = {
  en: {
    answer: "The short answer", onPage: "On this page", video: "Watch the walkthrough", mistakes: "Common mistakes", faq: "Questions technicians ask",
    sources: "Sources", author: "About the author", team: "Schemax team", updated: "Updated", read: "min read", checked: "Checked on",
    bio: "Written by the team behind Schemax Schematics, the Windows app that puts schematics and boardviews side by side. Spotted a mistake or have a question? Tell us on WhatsApp.",
    next: "Try it in Schemax", nextText: "Download the app, create your account inside it, and pick a plan. Both plans have every feature. Pay inside the app by UPI or card; plans never renew by themselves.",
    download: "Download for Windows", newer: "Next guide", older: "Previous guide", keep: "Keep reading",
    twin: "यह गाइड हिंदी में पढ़ें",
    views: "views", like: "Like this guide", unlike: "Take back your like", liked: "Thanks for the like!",
    helpful: "Did this guide help you?", helpfulText: "Tap the heart. It tells us what to write next, and helps other technicians find it.",
  },
  hi: {
    answer: "छोटा जवाब", onPage: "इस गाइड में", video: "वीडियो देखें", mistakes: "आम गलतियाँ", faq: "अक्सर पूछे जाने वाले सवाल",
    sources: "स्रोत", author: "लेखक के बारे में", team: "Schemax टीम", updated: "अपडेट", read: "मिनट", checked: "जाँचा गया",
    bio: "यह गाइड Schemax Schematics की टीम ने लिखी है: Windows ऐप जिसमें schematic और boardview साथ-साथ खुलते हैं। कोई गलती दिखी या सवाल है? WhatsApp पर बताइए।",
    next: "Schemax में करके देखें", nextText: "ऐप डाउनलोड करें, ऐप के अंदर अपना अकाउंट बनाएँ और प्लान चुनें। दोनों प्लान में सारे फीचर हैं। पेमेंट ऐप के अंदर UPI या कार्ड से; प्लान अपने-आप रिन्यू नहीं होते।",
    download: "Windows के लिए डाउनलोड करें", newer: "अगली गाइड", older: "पिछली गाइड", keep: "और पढ़ें",
    twin: "Read this guide in English",
    views: "बार पढ़ी गई", like: "यह गाइड पसंद करें", unlike: "पसंद वापस लें", liked: "पसंद करने के लिए धन्यवाद!",
    helpful: "क्या यह गाइड काम आई?", helpfulText: "दिल दबाइए: इससे हमें पता चलता है कि आगे क्या लिखें, और दूसरे टेक्नीशियन भी इसे ढूँढ पाते हैं।",
  },
};

export const meta: Route.MetaFunction = ({ loaderData }) => {
  if (!loaderData || "none" in loaderData) return [{ title: `Guide not found | ${SITE.name}` }, { name: "robots", content: "noindex" }];
  const { post, image, twin } = loaderData;
  const path = postPath(post);
  const modified = post.updated ?? post.date;
  const hl = post.lang === "hi" ? "hi-IN" : "en-IN";
  const alternates = twin
    ? { [hl]: path, [twin.lang === "hi" ? "hi-IN" : "en-IN"]: twin.path, "x-default": post.lang === "en" ? path : twin.path }
    : undefined;
  const org = { "@type": "Organization", name: SITE.name, url: SITE.url, logo: { "@type": "ImageObject", url: SITE.url + SITE.logo } };
  const ld: object[] = [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      description: post.description,
      inLanguage: hl,
      datePublished: post.date,
      dateModified: modified,
      author: { "@type": "Organization", name: `${SITE.name} team`, url: absUrl("/about") },
      publisher: org,
      image: SITE.url + image,
      mainEntityOfPage: absUrl(path),
      articleSection: topicOf(post).name,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: absUrl("/") },
        { "@type": "ListItem", position: 2, name: "Blog", item: absUrl("/blog") },
        { "@type": "ListItem", position: 3, name: post.title, item: absUrl(path) },
      ],
    },
  ];
  if (post.video)
    ld.push({
      "@context": "https://schema.org",
      "@type": "VideoObject",
      name: post.title,
      description: post.description,
      thumbnailUrl: `https://i.ytimg.com/vi/${post.video}/hqdefault.jpg`,
      embedUrl: `https://www.youtube.com/embed/${post.video}`,
      uploadDate: post.date,
    });
  return seo({
    title: post.seoTitle ?? post.title,
    suffix: " | Schemax",
    description: post.description,
    path,
    image,
    lang: post.lang,
    article: { published: post.date, modified },
    alternates,
    jsonLd: ld,
  });
};

type GuideData = Exclude<Route.ComponentProps["loaderData"], { none: true }>;

export default function BlogPost({ loaderData }: Route.ComponentProps) {
  return "none" in loaderData ? <NoPost /> : <Guide loaderData={loaderData} />;
}

/** The stand-in page (see the loader): goes straight on to the blog. */
function NoPost() {
  const navigate = useNavigate();
  useEffect(() => {
    void navigate("/blog/", { replace: true });
  }, [navigate]);
  return (
    <div className="wrap grid min-h-[50vh] place-items-center py-20 text-center text-muted">
      <p>
        No guide here. <Link to="/blog/" className="font-semibold text-brand">See all guides →</Link>
      </p>
    </div>
  );
}

function Guide({ loaderData }: { loaderData: GuideData }) {
  const { twin, newer, older, related: more } = loaderData;
  const { post, mins } = useFreshPost(loaderData.post, loaderData.mins, loaderData.live);
  const t = T[post.lang];
  const hi = post.lang === "hi" ? "hi" : undefined;
  // Spaced capitals suit English labels only; Hindi labels use the normal font.
  const label = hi ? "text-[.85rem] font-semibold" : "font-mono text-[11px] font-semibold uppercase tracking-[.14em]";
  // Posts written in the admin have an HTML body; their H2s carry the ids s1, s2 … (see db-posts.server.ts).
  const toc = [
    ...(post.answer ? [{ id: "answer", label: t.answer }] : []),
    ...(post.html ? (post.toc ?? []) : post.sections.map((s, i) => ({ id: `s${i + 1}`, label: s.h }))),
    ...(post.video ? [{ id: "video", label: t.video }] : []),
    ...(post.mistakes.length ? [{ id: "mistakes", label: t.mistakes }] : []),
    ...(post.faq.length ? [{ id: "faq", label: t.faq }] : []),
  ];
  const active = useActive(toc.map((x) => x.id));
  const stats = usePostStats(post.slug);

  return (
    <article lang={hi}>
      <Progress />
      {/* Title band only: no intro line and no cover picture (the cover shows on cards and in shares). Smaller on phones. */}
      <header className="relative overflow-hidden rounded-b-[28px] bg-[#042f2e] pb-7 pt-5 text-white min-[761px]:rounded-b-[56px] min-[761px]:pb-14 min-[761px]:pt-10">
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(900px_420px_at_85%_0%,rgba(45,212,191,.22),transparent_65%)]" />
        <div className="wrap relative">
          <div className="max-w-[900px]">
            <nav aria-label="Breadcrumb" className="mb-3.5 flex flex-wrap items-center gap-2 text-[.85rem] min-[761px]:mb-5" lang="en">
              <Link
                to="/blog/"
                prefetch="intent"
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-teal-300/35 bg-white/[.08] py-1 pl-2.5 pr-4 font-semibold text-teal-50 transition hover:border-teal-300/70 hover:bg-white/[.14] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300"
              >
                <Icon name="left" className="h-4 w-4 text-teal-300" />
                Blog
              </Link>
              <span className="inline-flex min-h-9 items-center rounded-full bg-teal-400/15 px-3.5 font-medium text-teal-200">{topicOf(post).name}</span>
            </nav>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11px] font-semibold uppercase tracking-[.1em] text-teal-300">
              <time dateTime={post.date}>{fmtDate(post.date, post.lang)}</time>
              {post.updated && post.updated !== post.date && <span>· {t.updated} {fmtDate(post.updated, post.lang)}</span>}
              <span>· {mins} {t.read}</span>
              {stats.counts && <span>· {fmtCount(stats.counts.views)} {t.views}</span>}
              {post.pillar && <span className="rounded-md bg-teal-400/20 px-1.5 py-0.5 text-[10px]">Pillar</span>}
            </div>
            <h1 className="mt-2.5 text-[1.6rem] font-bold leading-[1.15] tracking-tight min-[521px]:text-[2rem] min-[761px]:mt-3 min-[761px]:text-[2.6rem] min-[761px]:leading-[1.1] lg:text-[2.85rem]">{post.title}</h1>
            <div className="mt-4 flex flex-wrap items-center gap-2.5 text-[.9rem] text-teal-100/80 min-[761px]:mt-6 min-[761px]:gap-3">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-teal-400 text-[.85rem] font-bold text-teal-950 min-[761px]:h-10 min-[761px]:w-10 min-[761px]:text-base" aria-hidden="true">S</span>
              <span>
                <b className="font-semibold text-white">{t.team}</b>
                {post.tested && <> · {t.checked} {post.tested}</>}
              </span>
              <LikeButton s={stats} t={t} className="ml-auto border-teal-300/30 bg-white/[.06] text-teal-50 hover:border-rose-300/60 hover:bg-white/10 min-[761px]:ml-2" />
            </div>
          </div>
        </div>
      </header>

      <div className="wrap grid gap-12 pt-8 min-[761px]:pt-10 lg:grid-cols-[minmax(0,1fr)_290px]">
        <div className="min-w-0 max-w-[780px]">
          <details className="mb-6 rounded-2xl border border-line bg-surface px-4 py-3 lg:hidden">
            <summary className={`cursor-pointer ${label} text-muted`}>{t.onPage}</summary>
            <Toc items={toc} active={active} className="mt-3" />
          </details>

          {post.answer && (
            <section id="answer" className="relative scroll-mt-24 overflow-hidden rounded-2xl border border-teal-400/40 bg-[linear-gradient(135deg,var(--sx-brand-soft),var(--sx-surface)_75%)] p-5 min-[761px]:p-6">
              <span aria-hidden="true" className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-teal-400/15 blur-2xl" />
              <h2 className={`flex items-center gap-2.5 ${label} text-brand`}>
                <span aria-hidden="true" className="grid h-8 w-8 place-items-center rounded-lg bg-teal-400 text-teal-950"><Icon name="bolt" className="h-4 w-4" /></span>
                {t.answer}
              </h2>
              <p className="relative mt-3 text-[1.1rem] leading-relaxed text-ink">{post.html ? post.answer : <Inline text={post.answer} />}</p>
            </section>
          )}

          {post.html && (
            // HTML from the admin: cleaned when it was saved (admin/inc/html.php keeps article markup only).
            <div className="post-html lead-first mt-10" dangerouslySetInnerHTML={{ __html: post.html }} />
          )}

          {post.sections.map((s, i) => (
            <section key={i} id={`s${i + 1}`} className="mt-12 scroll-mt-24">
              <h2 className="flex items-start gap-3 text-[1.4rem] font-bold leading-snug tracking-tight text-ink min-[761px]:text-[1.6rem]">
                <span className="sec-num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <span>{s.h}</span>
              </h2>
              <div className="post-html mt-5">
                <Blocks blocks={s.body} />
              </div>
            </section>
          ))}

          {post.video && (
            <section id="video" className="mt-10 scroll-mt-24">
              <h2 className="text-[1.4rem] font-bold tracking-tight text-ink">{t.video}</h2>
              <div className="mt-4 aspect-video overflow-hidden rounded-2xl bg-[#042f2e]">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${post.video}`}
                  title={post.title}
                  loading="lazy"
                  allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full"
                />
              </div>
            </section>
          )}

          {post.mistakes.length > 0 && (
            <section id="mistakes" className="mt-10 scroll-mt-24">
              <h2 className="text-[1.4rem] font-bold tracking-tight text-ink">{t.mistakes}</h2>
              <ul className="mt-4 grid gap-2.5">
                {post.mistakes.map((m, i) => (
                  <li key={i} className="flex gap-3 rounded-2xl border border-amber-300/60 bg-amber-50 px-4 py-3 text-ink dark:border-amber-400/25 dark:bg-amber-400/10">
                    <span aria-hidden="true" className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-amber-500 text-[.75rem] font-extrabold text-white">!</span>
                    <span><Inline text={m} /></span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {post.faq.length > 0 && (
            <section id="faq" className="mt-10 scroll-mt-24">
              <h2 className="text-[1.4rem] font-bold tracking-tight text-ink">{t.faq}</h2>
              <div className="mt-4 divide-y divide-line rounded-2xl border border-line bg-surface">
                {post.faq.map((f, i) => (
                  <div key={i} className="px-5 py-4">
                    <h3 className="font-semibold text-ink">{f.q}</h3>
                    <p className="mt-1.5 text-ink/80"><Inline text={f.a} /></p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {post.sources && post.sources.length > 0 && (
            <section className="mt-10">
              <h2 className="text-[1.15rem] font-bold tracking-tight text-ink">{t.sources}</h2>
              <ul className="mt-3 grid gap-1.5 text-[.93rem]">
                {post.sources.map((s, i) => (
                  <li key={i}>
                    <a href={s.url} target="_blank" rel="noopener" className="text-brand underline decoration-teal-400/50 underline-offset-[3px] hover:decoration-teal-400">{s.label}</a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {stats.counts && (
            <section className="mt-12 flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-surface p-5 min-[761px]:p-6" aria-label={t.helpful}>
              <div className="min-w-0 flex-1 basis-60">
                <p className="text-[1.1rem] font-semibold text-ink">{stats.liked ? t.liked : t.helpful}</p>
                <p className="mt-1 text-[.93rem] text-muted">{t.helpfulText}</p>
              </div>
              <LikeButton s={stats} t={t} big className="border-line bg-soft text-ink hover:border-rose-300 hover:bg-rose-50 dark:hover:bg-rose-400/10" />
            </section>
          )}

          <section className="mt-6" aria-label={t.author}>
            <div className="flex items-center gap-4 rounded-2xl border border-line bg-soft p-5">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-[#042f2e] text-xl font-bold text-teal-300" aria-hidden="true">S</span>
              <div>
                <p className="font-semibold text-ink">{t.team}</p>
                <p className="mt-1 text-[.93rem] text-muted">{t.bio}</p>
              </div>
            </div>
          </section>

          <section className="mt-6 rounded-3xl bg-[#042f2e] bg-[radial-gradient(600px_300px_at_90%_0%,rgba(45,212,191,.3),transparent_60%)] p-6 text-white min-[761px]:p-8">
            <h2 className="text-[1.4rem] font-bold tracking-tight">{t.next}</h2>
            <p className="mt-2 text-teal-100/85">{t.nextText}</p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              {PLANS.map((p) => (
                <span key={p.name} className="rounded-2xl border border-teal-300/35 bg-white/5 px-4 py-2.5" lang="en">
                  <b className="text-xl">{p.price}</b> <span className="ml-1 text-[.85rem] text-teal-200">{p.name} · {p.period}</span>
                </span>
              ))}
            </div>
            <Link to="/download/" prefetch="intent" className="btn btn-sm btn-primary mt-5"><Icon name="win" className="h-[18px] w-[18px]" />{t.download}</Link>
          </section>

          {twin && (
            <p className="mt-6">
              <Link to={twin.path} lang={twin.lang === "hi" ? "hi" : "en"} className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 font-medium text-brand transition hover:border-teal-400">
                {t.twin} <span aria-hidden="true">→</span>
              </Link>
            </p>
          )}

          {(older || newer) && (
            <nav aria-label="More guides" className="mt-8 grid gap-3 min-[521px]:grid-cols-2">
              {older && <Pager to={older.path} label={`← ${t.older}`} title={older.title} />}
              {newer && <Pager to={newer.path} label={`${t.newer} →`} title={newer.title} right />}
            </nav>
          )}
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-24 grid gap-4">
            <nav aria-label={t.onPage} className="rounded-2xl border border-line bg-surface p-4">
              <p className={`mb-2 ${label} text-muted`}>{t.onPage}</p>
              <Toc items={toc} active={active} />
            </nav>
            <div className="rounded-2xl bg-[#042f2e] bg-[radial-gradient(300px_200px_at_100%_0%,rgba(45,212,191,.3),transparent_60%)] p-5 text-white" lang="en">
              <p className="font-semibold">Schemax for Windows</p>
              <p className="mt-1 text-[.88rem] text-teal-100/80">Schematics and boardviews side by side.</p>
              <ul className="mt-3 grid gap-1.5 text-[.88rem] text-teal-200">
                {PLANS.map((p) => <li key={p.name}><b className="mr-1.5 text-[1.05rem] text-white">{p.price}</b>{p.name} · {p.period}</li>)}
              </ul>
              <Link to="/download/" prefetch="intent" className="btn btn-sm btn-primary mt-4 w-full"><Icon name="win" className="h-[18px] w-[18px]" />Download</Link>
            </div>
          </div>
        </aside>
      </div>

      {more.length > 0 && (
        <section className="wrap mt-14 pb-4" aria-labelledby="keep-reading">
          <h2 id="keep-reading" className="mb-4 text-[1.35rem] font-bold tracking-tight text-ink">{t.keep}</h2>
          <div className="grid gap-2.5 min-[521px]:grid-cols-2 min-[521px]:gap-3.5 lg:grid-cols-3">
            {more.map((p) => <MiniCard key={p.path} p={p} />)}
          </div>
        </section>
      )}
    </article>
  );
}

/** Heart button with the number of likes; filled when this browser liked the post. Hidden without the API. */
function LikeButton({ s, t, big = false, className = "" }: { s: ReturnType<typeof usePostStats>; t: (typeof T)["en"]; big?: boolean; className?: string }) {
  if (!s.counts) return null;
  return (
    <button
      type="button"
      onClick={s.toggle}
      disabled={s.busy}
      aria-pressed={s.liked}
      title={s.liked ? t.unlike : t.like}
      className={`inline-flex items-center gap-2 rounded-full border font-semibold tabular-nums transition active:scale-95 disabled:cursor-wait ${big ? "min-h-12 px-5 text-[1.05rem]" : "min-h-10 px-4 text-[.92rem]"} ${className}`}
    >
      <Icon name="heart" className={`transition duration-300 ${big ? "h-6 w-6" : "h-5 w-5"} ${s.liked ? "scale-110 fill-rose-500 text-rose-500" : ""}`} />
      <span aria-hidden="true">{fmtCount(s.counts.likes)}</span>
      <span className="sr-only">{s.liked ? t.unlike : t.like} ({s.counts.likes})</span>
    </button>
  );
}

function Toc({ items, active, className = "" }: { items: { id: string; label: string }[]; active: string; className?: string }) {
  return (
    <ol className={`grid ${className}`}>
      {items.map((x) => (
        <li key={x.id}>
          <a
            href={`#${x.id}`}
            className={`block border-l-2 py-1.5 pl-3 text-[.88rem] leading-snug transition ${
              active === x.id ? "border-teal-400 font-semibold text-brand" : "border-line text-muted hover:text-ink"
            }`}
          >
            {x.label}
          </a>
        </li>
      ))}
    </ol>
  );
}

function Pager({ to, label, title, right = false }: { to: string; label: string; title: string; right?: boolean }) {
  return (
    <Link to={to} prefetch="intent" className={`block rounded-2xl border border-line bg-surface px-4 py-3.5 transition hover:border-teal-400 ${right ? "min-[521px]:col-start-2 min-[521px]:text-right" : ""}`}>
      <span className="block font-mono text-[11px] uppercase tracking-[.12em] text-muted">{label}</span>
      <span className="mt-1 block font-semibold leading-snug text-ink">{title}</span>
    </Link>
  );
}

/** The section being read: the last heading above 30% of the screen. */
function useActive(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  const key = ids.join(",");
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter((e): e is HTMLElement => !!e);
    let raf = 0;
    const update = () => {
      raf = 0;
      const line = window.innerHeight * 0.3;
      let cur = els[0]?.id ?? "";
      for (const el of els) if (el.getBoundingClientRect().top <= line) cur = el.id;
      setActive(cur);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return active;
}

/** Thin reading-progress bar along the top of the screen. */
function Progress() {
  const [w, setW] = useState(0);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setW(max > 0 ? Math.min(1, window.scrollY / max) : 0);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); cancelAnimationFrame(raf); };
  }, []);
  return <div aria-hidden="true" className="fixed left-0 top-0 z-[60] h-[3px] bg-teal-400 shadow-[0_0_10px_rgba(45,212,191,.6)]" style={{ width: `${w * 100}%` }} />;
}

