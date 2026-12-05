import { useLayoutEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router";
import gsap from "gsap";

type Props = {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
  /**
   * below: fade up as a group.
   * sides: each child glides in on its own, alternating left and right.
   * split: inside each child, [data-reveal="a"] slides in from one side and [data-reveal="b"]
   *        from the other (alternating per child), e.g. a feature picture and its text card.
   *        Do not put Tailwind translate-* classes on the a/b elements themselves.
   */
  from?: "below" | "sides" | "split";
};

const CLEAR = "opacity,transform,translate,scale";

/**
 * Animates children in when they scroll into view.
 * - Uses IntersectionObserver, so it works whatever the layout above does (sticky cards, late images).
 * - Always animates TO explicit values (opacity 1, x/y 0) and clears the inline styles after,
 *   so nothing can get stuck hidden, even with its own CSS transitions.
 * - Pre-rendered HTML stays visible (nothing is hidden until the script runs), so SEO is unaffected.
 */
export function Reveal({ children, className = "", stagger = 0.08, from = "below" }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const nav = useNavigationType();
  const { hash } = useLocation();

  // Layout effect: decide what to hide BEFORE the first paint, so a new page never flashes.
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const kids = [...root.children] as HTMLElement[];
    if (!kids.length) return;

    // Travel distance: shorter on phones so nothing pokes past the screen edge.
    const dx = Math.min(90, window.innerWidth * 0.12);
    const side = (i: number) => (i % 2 ? 1 : -1);
    const parts = (el: HTMLElement) => ({
      a: el.querySelector<HTMLElement>('[data-reveal="a"]'),
      b: el.querySelector<HTMLElement>('[data-reveal="b"]'),
    });
    const targets = from === "split" ? kids.flatMap((k) => Object.values(parts(k)).filter(Boolean) as HTMLElement[]) : kids;

    const hide = (el: HTMLElement) => {
      const i = kids.indexOf(el);
      if (from === "sides") gsap.set(el, { opacity: 0, x: side(i) * dx, y: 0, scale: 0.98 });
      else if (from === "split") {
        const { a, b } = parts(el);
        if (a) gsap.set(a, { opacity: 0, x: side(i) * dx * 1.2, scale: 0.94 });
        if (b) gsap.set(b, { opacity: 0, x: -side(i) * dx, y: 30 });
      } else gsap.set(el, { opacity: 0, y: 24 });
    };

    const show = (els: HTMLElement[]) => {
      const done = { opacity: 1, x: 0, y: 0, scale: 1, overwrite: true, clearProps: CLEAR };
      if (from === "split") {
        els.forEach((el) => {
          const { a, b } = parts(el);
          if (a) gsap.to(a, { ...done, duration: 1.1, ease: "expo.out" });
          if (b) gsap.to(b, { ...done, duration: 1.1, ease: "expo.out", delay: 0.14 });
        });
      } else if (from === "sides") {
        gsap.to(els, { ...done, duration: 1.15, ease: "expo.out" });
      } else {
        gsap.to(els, { ...done, duration: 0.7, ease: "power2.out", stagger });
      }
    };

    // Only hide what is still below the fold; anything already on screen or above stays as it is.
    // After a link to a new page (no #hash), the page is about to jump to the top, so measure from there.
    const vh = window.innerHeight;
    const shift = nav === "PUSH" && !hash ? window.scrollY : 0;
    const pending = kids.filter((el) => el.getBoundingClientRect().top + shift > vh * 0.92);
    pending.forEach(hide);

    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).map((e) => e.target as HTMLElement);
        if (!hit.length) return;
        hit.forEach((el) => io.unobserve(el));
        show(hit);
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.01 },
    );
    pending.forEach((el) => io.observe(el));

    return () => {
      io.disconnect();
      gsap.killTweensOf(targets);
      gsap.set(targets, { clearProps: CLEAR });
    };
  }, [from, stagger]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
