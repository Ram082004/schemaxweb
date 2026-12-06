import { useEffect, useRef } from "react";
import { Link } from "react-router";

/* ---------- Background: PCB traces (viewBox 1440 × 820) ---------- */
const TRACES = [
  "M-20 140H180L240 200H380",
  "M-20 172H150L210 232H300L340 272",
  "M-20 600H120L190 530H330",
  "M-20 640H160L230 710H420",
  "M60 840V720L120 660H240",
  "M420 -20V60L470 110H640",
  "M700 -20V40L740 80H900L950 30H1100",
  "M1460 120H1260L1200 180H1060",
  "M1460 160H1300L1240 220V320",
  "M1460 560H1320L1250 630H1120",
  "M1460 600H1360L1300 660V840",
  "M480 840V760L540 700H700",
  "M860 840V740L900 700H1040L1090 750",
];
const VIAS: [number, number][] = [
  [380, 200], [340, 272], [330, 530], [420, 710], [240, 660], [640, 110], [1100, 30],
  [1060, 180], [1240, 320], [1120, 630], [700, 700], [1090, 750],
];

const TRUST = ["Windows 10 & 11", "Cloud library", "Plans from ₹99"];

/**
 * Hero: PCB traces with running current in the background (they light up around the pointer)
 * behind centred text. The text intro is pure CSS (art.css), so it plays from the first paint with no flash.
 */
export function Hero() {
  const ref = useRef<HTMLElement>(null);

  // Pointer light on the traces.
  useEffect(() => {
    const hero = ref.current!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const s = { x: 0, y: 0, tx: 0, ty: 0, last: 0, visible: true };
    const target = (cx: number, cy: number) => {
      const r = hero.getBoundingClientRect();
      s.tx = cx - r.left; s.ty = cy - r.top; s.last = performance.now();
    };
    const center = () => { const r = hero.getBoundingClientRect(); s.x = s.tx = r.width * 0.5; s.y = s.ty = r.height * 0.45; };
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
      // Idle: drift on its own so phones (and still mice) always see the light move.
      if (!reduce && now - s.last > 2400) {
        const t = now / 1000;
        s.tx = r.width * (0.5 + 0.38 * Math.sin(t * 0.5));
        s.ty = r.height * (0.48 + 0.32 * Math.sin(t * 0.8 + 1));
      }
      const k = reduce ? 1 : 0.08;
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
    <section ref={ref} id="home" className="hero relative overflow-hidden text-white">
      <div className="ht-wrap ht-dim" aria-hidden="true">
        <svg className="ht" viewBox="0 0 1440 820" preserveAspectRatio="xMidYMid slice">
          {TRACES.map((d) => <path key={d} className="tr" d={d} />)}
          {TRACES.map((d, i) => (
            <path key={`p${d}`} className="pulse" d={d} pathLength={1000} style={{ "--d": `${6 + (i % 5) * 1.4}s`, "--w": `${-((i * 1.7) % 7)}s` } as React.CSSProperties} />
          ))}
          {VIAS.map(([x, y]) => <circle key={`${x}${y}`} className="via" cx={x} cy={y} r="5" />)}
        </svg>
      </div>
      <div className="ht-wrap ht-lit" aria-hidden="true">
        <svg className="ht" viewBox="0 0 1440 820" preserveAspectRatio="xMidYMid slice">
          {TRACES.map((d) => <path key={d} className="tr" d={d} />)}
          {VIAS.map(([x, y]) => <circle key={`${x}${y}`} className="via" cx={x} cy={y} r="5" />)}
        </svg>
      </div>

      <div className="wrap relative z-[2] flex flex-col items-center justify-center pb-16 pt-[110px] min-[861px]:pt-[128px] sm:pb-20 lg:min-h-[min(88svh,820px)] lg:pb-24">
        <div className="mx-auto max-w-[1100px] text-center">
          <span className="h-fade mb-5 inline-flex items-center gap-2 rounded-full border border-teal-300/25 bg-teal-950/60 px-3.5 py-1.5 text-[.8rem] text-teal-200 sm:mb-6 sm:text-[.85rem]" style={{ "--n": 0 } as React.CSSProperties}>
            <i className="pulse-dot h-2 w-2 rounded-full bg-teal-400 shadow-[0_0_12px_#2dd4bf]" />For mobile repair technicians
          </span>
          <h1 className="mb-5 text-balance text-[clamp(2.35rem,10vw,3.2rem)] font-bold leading-[1.04] tracking-[-0.035em] sm:mb-6 sm:text-[clamp(3rem,7vw,4.6rem)] lg:text-[clamp(3.2rem,4.8vw,4.6rem)]">
            <span className="block overflow-hidden pb-[.06em]"><span className="h-line">Every repair has a solution.</span></span>
            <span className="block overflow-hidden pb-[.12em]"><span className="h-line l2 hero-shine">Find it faster.</span></span>
          </h1>
          <p className="h-fade mx-auto mb-8 max-w-[600px] text-[1.02rem] font-light text-teal-100/90 sm:text-[1.15rem]" style={{ "--n": 1 } as React.CSSProperties}>
            Schematics and boardviews from one cloud library, with a schematic viewer and a board viewer that work together on one Windows screen.
          </p>
          <div className="h-fade flex justify-center gap-2.5 sm:gap-3.5" style={{ "--n": 2 } as React.CSSProperties}>
            <Link to="/#download" className="btn btn-primary flex-1 px-4 shadow-[0_10px_30px_-8px_rgba(45,212,191,.6)] max-[380px]:text-[.92rem] sm:flex-none sm:px-[26px]">Download free →</Link>
            <Link to="/#features" className="btn btn-ghost flex-1 px-4 max-[380px]:text-[.92rem] sm:flex-none sm:px-[26px]">See the tools</Link>
          </div>
          <ul className="h-fade mt-6 flex flex-wrap justify-center gap-x-4 gap-y-2 text-[.86rem] sm:mt-7 sm:gap-x-5 sm:text-[.9rem] text-teal-100/80" style={{ "--n": 3 } as React.CSSProperties}>
            {TRUST.map((t) => (
              <li key={t} className="flex items-center gap-2">
                <svg viewBox="0 0 24 24" className="h-4 w-4 text-teal-300" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                {t}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
