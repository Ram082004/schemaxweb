import { useCallback, useEffect, useRef, useState } from "react";
import { SpotCard } from "./Cards";
import { Icon } from "../Icon";
import type { PostCard } from "~/content/meta";
import { countsOf, type Counts } from "~/content/stats";

const MAX = 6; // posts in the carousel
const EVERY = 6000; // ms on each post

/**
 * Top of /blog: a carousel of posts picked at random, that moves on by itself every 6 seconds.
 * ‹ › buttons on both sides, dots below, swipe on phones, ← → keys. It stops while the pointer or the
 * keyboard focus is on it, while the tab is hidden, and for people who ask for less motion.
 * The build shows the newest posts first (the HTML search engines read); the browser shuffles them.
 */
export function Spotlight({ posts, counts }: { posts: PostCard[]; counts?: Record<string, Counts> | null }) {
  const [slides, setSlides] = useState(() => posts.slice(0, MAX));
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false); // pointer over it or focus inside
  const [still, setStill] = useState(false); // reduced motion, or the tab is hidden
  const key = posts.map((p) => p.path).join(" ");

  useEffect(() => {
    const a = [...posts];
    for (let k = a.length - 1; k > 0; k--) {
      const j = Math.floor(Math.random() * (k + 1));
      [a[k], a[j]] = [a[j], a[k]];
    }
    setSlides(a.slice(0, MAX));
    setI(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const n = slides.length;
  const go = useCallback((step: number) => setI((x) => (x + step + n) % n), [n]);

  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setStill(mq.matches || document.hidden);
    update();
    mq.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      mq.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  const playing = n > 1 && !hold && !still;
  useEffect(() => {
    if (!playing) return;
    const t = window.setTimeout(() => go(1), EVERY);
    return () => window.clearTimeout(t);
  }, [i, playing, go]);

  const x0 = useRef<number | null>(null);
  if (!n) return null;

  const arrow =
    "absolute z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-line bg-surface/95 text-ink shadow-[0_12px_28px_-12px_rgb(var(--sx-shadow)/.55)] backdrop-blur transition hover:scale-105 hover:border-teal-400 hover:bg-teal-400 hover:text-teal-950 top-[100px] sm:top-[130px] lg:top-1/2 lg:h-12 lg:w-12";

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured posts"
      className="relative"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHold(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHold(false)}
      onFocus={(e) => (e.target as HTMLElement).matches(":focus-visible") && setHold(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHold(false);
      }}
      onKeyDown={(e) => {
        if (n < 2) return;
        if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
        if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
      }}
      onTouchStart={(e) => { x0.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (x0.current === null) return;
        const dx = e.changedTouches[0].clientX - x0.current;
        x0.current = null;
        if (n > 1 && Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
      }}
    >
      {/* All slides sit in one grid cell: the box is as tall as the tallest, so nothing jumps. */}
      <div className="grid overflow-x-clip" aria-live={playing ? "off" : "polite"}>
        {slides.map((p, k) => {
          const on = k === i;
          return (
            <div
              key={p.path}
              role="group"
              aria-roledescription="slide"
              aria-label={`${k + 1} of ${n}`}
              aria-hidden={!on}
              inert={!on}
              className={`[grid-area:1/1] transition-[opacity,translate,visibility] duration-500 ease-out ${on ? "visible translate-x-0 opacity-100" : `invisible opacity-0 ${k < i ? "-translate-x-6" : "translate-x-6"}`}`}
            >
              <SpotCard p={p} c={countsOf(counts, p.slug)} />
            </div>
          );
        })}
      </div>

      {n > 1 && (
        <>
          <button type="button" onClick={() => go(-1)} aria-label="Previous post" className={`${arrow} left-2 lg:-left-6 xl:-left-[58px]`}>
            <Icon name="left" className="h-5 w-5" />
          </button>
          <button type="button" onClick={() => go(1)} aria-label="Next post" className={`${arrow} right-2 lg:-right-6 xl:-right-[58px]`}>
            <Icon name="right" className="h-5 w-5" />
          </button>
          <div className="mt-4 flex justify-center gap-2">
            {slides.map((p, k) => (
              <button
                key={p.path}
                type="button"
                onClick={() => setI(k)}
                aria-label={`Show post ${k + 1}: ${p.title}`}
                aria-current={k === i ? "true" : undefined}
                className="group grid h-6 place-items-center"
              >
                <span className={`relative block h-2 overflow-hidden rounded-full transition-all duration-300 ${k === i ? "w-8 bg-teal-400/30" : "w-2 bg-line group-hover:bg-teal-400/60"}`}>
                  {k === i && (
                    // Fills up while the slide is shown: when it is full, the next post comes.
                    <span key={`${i}-${playing}`} className={`absolute inset-0 origin-left rounded-full bg-teal-400 ${playing ? "sx-fill" : ""}`} style={{ animationDuration: `${EVERY}ms` }} />
                  )}
                </span>
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
