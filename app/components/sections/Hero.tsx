import { useEffect, useRef } from "react";
import { Link } from "react-router";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

const WORDS = [
  { t: "BoardView", c: "w1" },
  { t: "Schematics", c: "o w2" },
  { t: "Diode", c: "o w3" },
  { t: "PCB", c: "w4" },
  { t: "Netname", c: "o w5" },
  { t: "Repair", c: "w6" },
];

/** Spotlight Reveal hero: a light follows the pointer (or drifts on its own) and uncovers hidden words. */
export function Hero() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.from(".hero-anim", { y: 26, opacity: 0, duration: 0.8, ease: "power3.out", stagger: 0.1 });
  }, { scope: ref });

  useEffect(() => {
    const hero = ref.current!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const s = { x: 0, y: 0, tx: 0, ty: 0, last: 0, visible: true };
    const target = (cx: number, cy: number) => {
      const r = hero.getBoundingClientRect();
      s.tx = cx - r.left; s.ty = cy - r.top; s.last = performance.now();
    };
    const center = () => { const r = hero.getBoundingClientRect(); s.x = s.tx = r.width / 2; s.y = s.ty = r.height * 0.42; };
    const onMove = (e: PointerEvent) => e.pointerType === "mouse" && target(e.clientX, e.clientY);
    const onDown = (e: PointerEvent) => target(e.clientX, e.clientY);
    const onTouch = (e: TouchEvent) => target(e.touches[0].clientX, e.touches[0].clientY);
    hero.addEventListener("pointermove", onMove);
    hero.addEventListener("pointerdown", onDown);
    hero.addEventListener("touchstart", onTouch, { passive: true });
    hero.addEventListener("touchmove", onTouch, { passive: true });
    window.addEventListener("resize", center);
    const io = new IntersectionObserver(([e]) => (s.visible = e.isIntersecting));
    io.observe(hero);
    center();

    let raf = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!s.visible) return;
      const r = hero.getBoundingClientRect();
      // Idle: drift on its own so phones (and still mice) always see the effect.
      if (!reduce && now - s.last > 2200) {
        const t = now / 1000;
        s.tx = r.width * (0.5 + 0.36 * Math.sin(t * 0.55));
        s.ty = r.height * (0.5 + 0.34 * Math.sin(t * 0.85 + 1));
      }
      const k = reduce ? 1 : 0.12;
      s.x += (s.tx - s.x) * k;
      s.y += (s.ty - s.y) * k;
      hero.style.setProperty("--sx", `${s.x.toFixed(1)}px`);
      hero.style.setProperty("--sy", `${s.y.toFixed(1)}px`);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", center);
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerdown", onDown);
      hero.removeEventListener("touchstart", onTouch);
      hero.removeEventListener("touchmove", onTouch);
    };
  }, []);

  return (
    <section ref={ref} id="home" className="hero relative flex items-center overflow-hidden pb-24 pt-[92px] text-center text-white min-[861px]:pb-24 min-[861px]:pt-[110px]">
      <div className="spot-base" aria-hidden="true" />
      <div className="spot-layer" aria-hidden="true">
        {WORDS.map((w) => <span key={w.t} className={`spot-word ${w.c}`}>{w.t}</span>)}
      </div>

      <div className="wrap relative z-[2]">
        <span className="hero-anim mb-5 inline-flex items-center gap-2 rounded-full border border-teal-300/25 bg-teal-950/60 px-3.5 py-1.5 text-[.8rem] text-teal-200 sm:mb-[26px] sm:text-[.85rem]">
          <i className="pulse-dot h-2 w-2 rounded-full bg-teal-400 shadow-[0_0_12px_#2dd4bf]" />For mobile repair technicians
        </span>
        <h1 className="hero-anim mx-auto mb-[18px] max-w-[1050px] text-balance text-[clamp(2.3rem,10.5vw,3rem)] font-bold leading-[1.04] tracking-[-0.035em] sm:mb-6 sm:text-[clamp(2.8rem,7.4vw,6.2rem)]">
          Every repair has <span className="text-teal-300">a solution.</span> <span className="text-teal-100/60">Find it faster.</span>
        </h1>
        <p className="hero-anim mx-auto mb-7 max-w-[600px] text-[1.02rem] font-light text-teal-100 sm:mb-[34px] sm:text-[1.15rem]">
          Schematics and boardviews from one cloud library, with a schematic viewer and a board viewer that work together on one Windows screen.
        </p>
        <div className="hero-anim mx-auto flex max-w-[340px] flex-col items-stretch justify-center gap-3 sm:max-w-none sm:flex-row sm:flex-wrap sm:gap-3.5">
          <Link to="/#download" className="btn btn-primary">Download free →</Link>
          <Link to="/#features" className="btn btn-ghost">See the tools</Link>
        </div>
      </div>
    </section>
  );
}
