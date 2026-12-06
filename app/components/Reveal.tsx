import { useEffect, useLayoutEffect, useRef } from "react";

type Props = {
  children: React.ReactNode;
  className?: string;
  /** Extra delay, as a share of the screen height, for each item that sits in the same row (grids). */
  stagger?: number;
  /**
   * below: fade up.
   * sides: each child glides in from the left or the right (alternating) to the centre.
   * split: inside each child, [data-reveal="a"] comes from one side and [data-reveal="b"]
   *        from the other (alternating per child), e.g. a feature picture and its text card.
   *        Do not put Tailwind translate-* classes on the a/b elements themselves.
   */
  from?: "below" | "sides" | "split";
};

// Becomes true after the first page has been painted. Until then (the pre-rendered page on
// first load) anything already on screen stays as it is, so nothing visibly jumps.
let painted = false;

const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

type Item = { el: HTMLElement; i: number; now: number; hold: boolean };

/**
 * Scroll-linked reveal. Each child moves in as it rises into view and moves back out if you
 * scroll back up, so the motion follows the scroll in both directions, every time.
 * - Works with sticky children (the About cards): the position is read live every frame.
 * - Smoothed, frame-rate independent, and only runs while the block is near the screen.
 * - Items near the very end of the page finish when the page can't scroll any further.
 * - Pre-rendered HTML stays fully visible until the script runs, so SEO is unaffected.
 */
export function Reveal({ children, className = "", stagger = 0.05, from = "below" }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    painted = true;
  }, []);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const kids = [...root.children] as HTMLElement[];
    if (!kids.length) return;

    const firstLoad = !painted;
    const items: Item[] = kids.map((el, i) => ({ el, i, now: -1, hold: false }));
    const part = (el: HTMLElement, k: "a" | "b") => el.querySelector<HTMLElement>(`[data-reveal="${k}"]`);
    const targets = from === "split" ? kids.flatMap((k) => [part(k, "a"), part(k, "b")].filter(Boolean) as HTMLElement[]) : kids;

    const write = (it: Item, p: number) => {
      const { el, i } = it;
      const side = i % 2 ? 1 : -1;
      const dx = Math.min(from === "sides" ? 140 : 100, window.innerWidth * (from === "sides" ? 0.14 : 0.12));
      if (from === "split") {
        const a = part(el, "a");
        const b = part(el, "b");
        const ea = ease(p);
        const eb = ease(clamp((p - 0.14) / 0.86));
        if (a) style(a, ea, `translate3d(${side * dx * 1.2 * (1 - ea)}px,0,0) scale(${0.93 + 0.07 * ea})`);
        if (b) style(b, eb, `translate3d(${-side * dx * (1 - eb)}px,${28 * (1 - eb)}px,0)`);
      } else if (from === "sides") {
        const e = ease(p);
        style(el, e, `translate3d(${side * dx * (1 - e)}px,0,0) rotate(${side * 1.6 * (1 - e)}deg) scale(${0.95 + 0.05 * e})`);
      } else {
        const e = ease(p);
        style(el, e, `translate3d(0,${30 * (1 - e)}px,0)`);
      }
    };

    // The item's own transform moves its box; undo that so the measured top is its real place.
    const layoutTop = (it: Item) => {
      const r = it.el.getBoundingClientRect();
      if (from === "split" || it.now < 0 || it.now >= 1) return r.top;
      const e = ease(it.now);
      if (from === "below") return r.top - 30 * (1 - e);
      const s = 0.95 + 0.05 * e;
      return r.top + (r.height * (1 / s - 1)) / 2;
    };

    // Progress 0 → 1 as the item's top rises from the bottom of the screen to 40% of its height.
    // Near the end of the page it finishes where the page stops scrolling.
    const goal = (it: Item, top: number, rowIndex: number, vh: number, leftToScroll: number) => {
      // top - leftToScroll is where this top ends up when the page is scrolled all the way down.
      const end = Math.max(vh * 0.4, top - leftToScroll - 4);
      const start = Math.max(vh * 1.02, end + vh * 0.3) - rowIndex * stagger * vh;
      let p = clamp((start - top) / (start - end));
      if (it.hold) {
        if (top >= vh || p >= 1) it.hold = false;
        else p = 1;
      }
      return p;
    };

    let raf = 0;
    let last = 0;
    let near = true;

    const frame = (time: number) => {
      raf = 0;
      const vh = window.innerHeight;
      const leftToScroll = Math.max(0, document.documentElement.scrollHeight - vh - window.scrollY);
      const dt = last ? Math.min(64, time - last) : 16;
      last = time;
      const k = 1 - Math.exp(-dt / 90);

      // Read everything first, then write, so the browser lays out the page only once.
      const tops = items.map(layoutTop);
      const goals = items.map((it, n) => {
        const row = tops.slice(0, n).filter((t) => Math.abs(t - tops[n]) < 6).length;
        return goal(it, tops[n], row, vh, leftToScroll);
      });

      let moving = false;
      items.forEach((it, n) => {
        const g = goals[n];
        const next = it.now < 0 ? g : Math.abs(g - it.now) < 0.002 ? g : it.now + (g - it.now) * k;
        if (next !== it.now) {
          it.now = next;
          write(it, next);
        }
        if (next !== g) moving = true;
      });
      if (near || moving) raf = requestAnimationFrame(frame);
      else last = 0;
    };

    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    // First load: whatever is already on screen keeps its painted state until it leaves the screen.
    if (firstLoad) {
      const vh = window.innerHeight;
      items.forEach((it) => {
        const top = it.el.getBoundingClientRect().top;
        it.hold = top < vh;
      });
    }

    const io = new IntersectionObserver(
      ([e]) => {
        near = e.isIntersecting;
        if (near) kick();
      },
      { rootMargin: "25% 0px 25% 0px" },
    );
    io.observe(root);
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    // Runs before the first paint of a new page, after the scroll position has been set.
    kick();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
      targets.forEach((el) => {
        el.style.opacity = "";
        el.style.transform = "";
      });
    };
  }, [from, stagger]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/** Applies one frame; at the end state the inline styles are removed so CSS hover effects work. */
function style(el: HTMLElement, e: number, transform: string) {
  if (e >= 1) {
    el.style.opacity = "";
    el.style.transform = "";
  } else {
    el.style.opacity = String(Math.max(0, e).toFixed(3));
    el.style.transform = transform;
  }
}
