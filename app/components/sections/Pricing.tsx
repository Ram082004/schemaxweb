import { useLayoutEffect, useRef, useState } from "react";
import { PLAN_FEATURES, PLANS } from "~/lib/site";
import { Reveal } from "../Reveal";
import { SectionHead } from "./SectionHead";

/**
 * Pricing: Expanding Row. Hover (desktop) or tap a plan to open it. Pro is open first.
 * Both plans have the same features; Starter = 1 month, Pro = 1 year.
 * Motion: each plan glides in from its side as it scrolls into view (Reveal). Opening a plan widens it on
 * desktop (CSS flex transition); on phones and tablets the cards grow and shrink in height (Web Animations),
 * and the new content fades up. A closed plan dips slightly when tapped.
 */
export function Pricing({ head = true }: { head?: boolean }) {
  const [open, setOpen] = useState(PLANS.findIndex((p) => p.featured));
  const H = head ? "h3" : "h2"; // plan names: the next heading level under the section title (or the page title)
  const box = useRef<HTMLElement>(null);
  const heights = useRef<number[] | null>(null); // card heights just before a change (phones and tablets)
  const cards = () => [...(box.current?.querySelectorAll<HTMLElement>("article") ?? [])];

  const pick = (i: number) => {
    if (i === open) return;
    if (innerWidth <= 860) heights.current = cards().map((c) => c.offsetHeight);
    setOpen(i);
  };
  const hoverOpen = (i: number) => {
    if (matchMedia("(hover: hover)").matches && innerWidth > 860) pick(i);
  };

  // After the change: animate each card from its old height to its new one.
  useLayoutEffect(() => {
    const from = heights.current;
    heights.current = null;
    if (!from || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    cards().forEach((card, n) => {
      const to = card.offsetHeight;
      if (from[n] && from[n] !== to) {
        card.animate([{ height: `${from[n]}px` }, { height: `${to}px` }], { duration: 560, easing: "cubic-bezier(.7,0,.2,1)" });
      }
    });
  }, [open]);

  // overflow-x-clip: plans gliding in from the sides never widen the page on phones.
  return (
    <section ref={box} id="pricing" className="section band overflow-x-clip">
      <div className="wrap">
        {head && <SectionHead eyebrow="Plans" title="Two plans. Pick yours." lead="Same features in both. Starter for 1 month, Pro for 1 year. Hover or tap a plan to open it." />}
        <Reveal from="sides" className="grid gap-3.5 min-[861px]:flex min-[861px]:h-[470px]">
            {PLANS.map((p, i) => {
              const on = open === i;
              const dark = !!p.featured;
              return (
                <article
                  key={p.name}
                  onMouseEnter={() => hoverOpen(i)}
                  onClick={() => pick(i)}
                  className={`relative overflow-hidden rounded-[28px] border transition-[flex,box-shadow,scale] duration-[650ms] ease-[cubic-bezier(.7,0,.2,1)] min-[861px]:min-w-0 ${on ? "z-[2] cursor-default shadow-[0_30px_70px_rgb(var(--sx-shadow)/.18),0_60px_120px_rgb(var(--sx-shadow)/.1)] min-[861px]:flex-[1.8]" : "cursor-pointer shadow-[0_10px_30px_rgb(var(--sx-shadow)/.06)] active:scale-[.985] active:duration-150 min-[861px]:flex-1"} ${dark ? "border-teal-700 bg-[radial-gradient(circle_at_90%_0%,rgba(45,212,191,.22),transparent_55%),linear-gradient(160deg,#0a3b38,#042f2e)] text-white" : "border-line bg-surface"}`}
                >
                  {/* Closed: name, price, period and a big vertical word. A real button, so keyboards and screen
                      readers can open it ("Starter plan, ₹99 for 1 month, button, collapsed"). */}
                  <button
                    type="button"
                    aria-expanded={on}
                    aria-controls={`plan-${i}`}
                    aria-label={`${p.name} plan, ${p.price} for ${p.period}. Show the plan`}
                    onClick={(e) => {
                      e.stopPropagation();
                      pick(i);
                      // keyboard users land on the plan they opened, not on nothing
                      requestAnimationFrame(() => document.getElementById(`plan-${i}-h`)?.focus({ preventScroll: true }));
                    }}
                    className={`${on ? "hidden" : "flex animate-[fadeUp_.45s_ease]"} w-full cursor-pointer items-center justify-between gap-3 rounded-[28px] px-6 py-[22px] text-left focus-visible:outline-offset-[-6px] min-[861px]:absolute min-[861px]:inset-0 min-[861px]:flex-col min-[861px]:items-start min-[861px]:p-[30px]`}
                  >
                    <span className="block">
                      <span className={`text-[1.5rem] font-extrabold tracking-[-0.02em] ${dark ? "text-white" : "text-ink"}`}>{p.name}</span>
                      <span className="mt-1 flex items-end gap-1.5">
                        <span className="text-[1.8rem] font-bold leading-none tracking-[-0.04em] min-[861px]:text-[2.4rem]">{p.price}</span>
                        <span className={`mb-0.5 text-[.95rem] ${dark ? "text-teal-200" : "text-muted"}`}>/ {p.period}</span>
                      </span>
                    </span>
                    <span aria-hidden="true" className="hidden self-end text-[3.2rem] font-extrabold tracking-[-0.04em] opacity-30 [writing-mode:vertical-rl] rotate-180 min-[861px]:block">{p.name}</span>
                    <span className={`text-[.9rem] font-semibold ${dark ? "text-teal-300" : "text-brand"}`}>View plan +</span>
                  </button>

                  {/* Open: full details */}
                  <div id={`plan-${i}`} className={`${on ? "grid animate-[fadeUp_.45s_ease]" : "hidden"} gap-6 px-6 py-[30px] min-[861px]:absolute min-[861px]:inset-0 min-[861px]:grid-cols-2 min-[861px]:content-center min-[861px]:p-11`}>
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <H id={`plan-${i}-h`} tabIndex={-1} className={`text-[2rem] font-extrabold leading-none tracking-[-0.03em] outline-none ${dark ? "text-white" : "text-ink"}`}>{p.name}</H>
                        <span className={`rounded-full px-3 py-1 text-[.78rem] font-semibold ${dark ? "bg-teal-400 text-teal-950" : "bg-brand-soft text-brand"}`}>{p.period}</span>
                        {dark && <span className="text-[.78rem] font-semibold uppercase tracking-[.12em] text-teal-300">★ Best value</span>}
                      </div>
                      <div className="mb-1.5 mt-4 flex items-end gap-2">
                        <span className="text-[3.2rem] font-bold leading-none tracking-[-0.04em]">{p.price}</span>
                        <span className={`mb-1 text-[1rem] ${dark ? "text-teal-200" : "text-muted"}`}>/ {p.per}</span>
                      </div>
                      <p className={`mb-5 mt-2 text-[.95rem] ${dark ? "text-teal-100" : "text-muted"}`}>{p.tagline}</p>
                      <a href="#download" className={`btn ${dark ? "btn-primary" : "btn-dark"}`}>Get {p.name} →</a>
                    </div>
                    <ul className={`ticks ${dark ? "ticks-dark" : ""}`}>
                      {PLAN_FEATURES.map((f) => <li key={f}>{f}</li>)}
                    </ul>
                  </div>
                </article>
              );
            })}
        </Reveal>
        <p className="mt-[26px] text-center text-[.85rem] text-muted">Download the app, then pay inside it with UPI or card.</p>
      </div>
    </section>
  );
}
