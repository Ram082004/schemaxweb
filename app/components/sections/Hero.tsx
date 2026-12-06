import { useEffect, useRef } from "react";
import { Link } from "react-router";
import gsap from "gsap";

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

/* ---------- The app picture: one net shown in both views ---------- */
type Net = { name: string; parts: number; diode: string; sch: string; dot: [number, number]; pads: [number, number][] };
const NETS: Net[] = [
  { name: "VBAT_SYS", parts: 5, diode: "0.432", sch: "M164 66H242M206 66V86", dot: [206, 66], pads: [[98, 50], [150, 70], [114, 122], [160, 142], [218, 128]] },
  { name: "VBUS", parts: 4, diode: "0.512", sch: "M18 76H96M48 76V96", dot: [48, 76], pads: [[68, 138], [112, 180], [198, 170], [200, 80]] },
  { name: "PP_1V8", parts: 6, diode: "0.381", sch: "M164 128H242M222 128V146", dot: [222, 128], pads: [[50, 94], [40, 170], [72, 112], [130, 122], [204, 100], [228, 56]] },
];
// Small two-pad parts on the board: x, y, vertical.
const SMD: [number, number, boolean?][] = [
  [122, 122], [210, 128], [160, 150, true], [60, 138], [206, 170], [40, 178, true], [196, 100], [80, 112],
  [124, 60, true], [234, 162, true], [30, 120, true], [112, 152], [186, 194],
];
const TRUST = ["Windows 10 & 11", "Cloud library", "Plans from ₹99"];

const gnd = (x: number, y: number) => `M${x - 8} ${y}H${x + 8}M${x - 5} ${y + 4}H${x + 5}M${x - 2} ${y + 8}H${x + 2}`;
const cap = (x: number, y: number) => `M${x} ${y}V${y + 20}M${x - 10} ${y + 20}H${x + 10}M${x - 10} ${y + 26}H${x + 10}M${x} ${y + 26}V${y + 38}${gnd(x, y + 38)}`;

function Schematic() {
  return (
    <svg viewBox="0 0 260 220">
      <g className="sw">
        <rect x="96" y="46" width="68" height="128" rx="4" fill="#fff" />
        <path d={`M18 76H96${cap(48, 76)}M18 146H96M164 66H242${cap(206, 66)}M164 128H242${cap(222, 128)}`} />
      </g>
      {NETS.map((n, k) => (
        <g key={n.name} className="sn" style={k ? { opacity: 0 } : undefined}>
          <path d={n.sch} pathLength={1} />
          <circle cx={n.dot[0]} cy={n.dot[1]} r="4.5" />
        </g>
      ))}
      <g className="st">
        <text x="130" y="104" textAnchor="middle">U2</text>
        <text x="130" y="118" textAnchor="middle" className="dim">PMIC</text>
        <text x="60" y="101" className="dim">C12</text>
        <text x="219" y="99" className="dim">C140</text>
        <text x="182" y="162" className="dim">C141</text>
        <text x="20" y="140">VBAT</text>
        <text x="20" y="70" className="sl">VBUS</text>
        <text x="168" y="60" className="sl on">VBAT_SYS</text>
        <text x="168" y="122" className="sl">PP_1V8</text>
      </g>
    </svg>
  );
}

function Board() {
  const pins = (x: number, y: number, w: number, h: number) => {
    const out: React.ReactNode[] = [];
    for (let i = 8; i < w - 4; i += 9) out.push(<rect key={`t${i}`} x={x + i} y={y - 3} width="3" height="3" />, <rect key={`b${i}`} x={x + i} y={y + h} width="3" height="3" />);
    for (let i = 8; i < h - 4; i += 9) out.push(<rect key={`l${i}`} x={x - 3} y={y + i} width="3" height="3" />, <rect key={`r${i}`} x={x + w} y={y + i} width="3" height="3" />);
    return out;
  };
  return (
    <svg viewBox="0 0 260 220">
      <rect x="8" y="8" width="244" height="204" rx="16" className="bb" />
      <g className="bi">
        <rect x="26" y="28" width="72" height="66" rx="6" />
        <rect x="150" y="30" width="78" height="50" rx="6" />
        <rect x="92" y="180" width="76" height="20" rx="4" />
      </g>
      <g className="bpin">{pins(26, 28, 72, 66)}{pins(150, 30, 78, 50)}</g>
      <g className="bpin">
        {SMD.map(([x, y, v], i) =>
          v ? (
            <g key={i}><rect x={x - 3.5} y={y - 8} width="7" height="16" rx="1" className="bs" /><rect x={x - 3.5} y={y - 10} width="7" height="5" /><rect x={x - 3.5} y={y + 5} width="7" height="5" /></g>
          ) : (
            <g key={i}><rect x={x - 8} y={y - 3.5} width="16" height="7" rx="1" className="bs" /><rect x={x - 10} y={y - 3.5} width="5" height="7" /><rect x={x + 5} y={y - 3.5} width="5" height="7" /></g>
          ),
        )}
      </g>
      <g className="bt">
        <text x="62" y="58" textAnchor="middle">U1</text>
        <text x="62" y="72" textAnchor="middle" className="dim">CPU</text>
        <text x="189" y="53" textAnchor="middle">U2</text>
        <text x="189" y="66" textAnchor="middle" className="dim">PMIC</text>
        <text x="130" y="194" textAnchor="middle" className="dim">J1</text>
      </g>
      {NETS.map((n, k) => (
        <g key={n.name} className="bn" style={k ? { opacity: 0 } : undefined}>
          <path className="bw" d={`M${n.pads.map((p) => p.join(" ")).join("L")}`} />
          {n.pads.map(([x, y]) => (
            <g key={`${x}-${y}`} className="bp">
              <circle cx={x} cy={y} r="9" className="halo" />
              <circle cx={x} cy={y} r="4.2" />
            </g>
          ))}
        </g>
      ))}
    </svg>
  );
}

function HeroApp() {
  const n = NETS[0];
  return (
    <div className="ha ha-intro" aria-hidden="true">
      <div className="ha-tilt">
        <div className="ha-win">
          <div className="ha-top">
            <div className="ha-q">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></svg>
              <span className="ha-typed">{n.name}</span>
              <i className="ha-caret" />
            </div>
            <span className="ha-mode">PDF + PCB</span>
          </div>
          <div className="ha-panes">
            <div className="ha-pane ha-sch"><span className="ha-label">Schematic · p.12</span><Schematic /></div>
            <div className="ha-pane ha-brd"><span className="ha-label">Board · Top</span><Board /></div>
          </div>
          <div className="ha-status">
            <i className="ha-dot" />Net <b className="f-net">{n.name}</b><span className="f-parts">{n.parts} parts</span>
            <span className="ha-diode">Diode <b className="f-diode">{n.diode}</b></span>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Hero: PCB traces with running current in the background (they light up around the pointer),
 * and a live app window that finds a net in the schematic and on the board, one net after another
 * (the status bar along its bottom shows the part count and diode reading).
 * The text and window intro is pure CSS (art.css), so it plays from the first paint with no flash.
 */
export function Hero() {
  const ref = useRef<HTMLElement>(null);

  // Pointer light on the traces + gentle 3D tilt of the app window.
  useEffect(() => {
    const hero = ref.current!;
    const tilt = hero.querySelector<HTMLElement>(".ha-tilt")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wide = matchMedia("(min-width: 1024px)");
    const s = { x: 0, y: 0, tx: 0, ty: 0, last: 0, visible: true };
    const target = (cx: number, cy: number) => {
      const r = hero.getBoundingClientRect();
      s.tx = cx - r.left; s.ty = cy - r.top; s.last = performance.now();
    };
    const center = () => { const r = hero.getBoundingClientRect(); s.x = s.tx = r.width * 0.6; s.y = s.ty = r.height * 0.45; };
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
      if (!reduce && wide.matches) {
        const mx = s.x / r.width - 0.5;
        const my = s.y / r.height - 0.5;
        tilt.style.setProperty("--ry", (mx * 12).toFixed(2));
        tilt.style.setProperty("--rx", (-my * 8).toFixed(2));
      } else {
        tilt.style.removeProperty("--ry");
        tilt.style.removeProperty("--rx");
      }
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

  // The app loop: type a net name, light it in the schematic, then show its pads on the board.
  useEffect(() => {
    const hero = ref.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const typed = hero.querySelector<HTMLElement>(".ha-typed")!;
    const sch = [...hero.querySelectorAll<SVGGElement>(".sn")];
    const brd = [...hero.querySelectorAll<SVGGElement>(".bn")];
    const labels = [...hero.querySelectorAll<SVGTextElement>(".sl")];
    const labelOf = (name: string) => labels.find((l) => l.textContent === name);
    const fill = (sel: string, v: string) => hero.querySelectorAll(sel).forEach((e) => (e.textContent = v));

    const ctx = gsap.context(() => {
      const path = (k: number) => sch[k].querySelector("path")!;
      const dot = (k: number) => sch[k].querySelector("circle")!;
      const wire = (k: number) => brd[k].querySelector(".bw")!;
      const pads = (k: number) => [...brd[k].querySelectorAll(".bp")];
      const reset = (k: number) => {
        gsap.set([sch[k], brd[k]], { opacity: 1 });
        gsap.set(path(k), { strokeDashoffset: 1, opacity: 1 });
        gsap.set(dot(k), { scale: 0, opacity: 1, transformOrigin: "50% 50%" });
        gsap.set(wire(k), { opacity: 0 });
        gsap.set(pads(k), { scale: 0, opacity: 1, transformOrigin: "50% 50%" });
      };
      NETS.forEach((_, k) => reset(k));
      labels.forEach((l) => l.classList.remove("on"));

      const tl = gsap.timeline({ repeat: -1, delay: 0.9 });
      NETS.forEach((n, k) => {
        const t = { i: 0 };
        tl.call(() => (typed.textContent = ""));
        tl.to(t, { i: n.name.length, duration: n.name.length * 0.075, ease: "none", onUpdate: () => (typed.textContent = n.name.slice(0, Math.round(t.i))) });
        tl.to(path(k), { strokeDashoffset: 0, duration: 0.75, ease: "power2.inOut" }, "+=0.2");
        tl.to(dot(k), { scale: 1, duration: 0.4, ease: "back.out(3)" }, "<0.45");
        tl.call(() => labelOf(n.name)?.classList.add("on"), undefined, "<");
        tl.to(wire(k), { opacity: 1, duration: 0.5 }, "+=0.05");
        tl.to(pads(k), { scale: 1, duration: 0.45, ease: "back.out(3)", stagger: 0.07 }, "<");
        tl.call(() => { fill(".f-net", n.name); fill(".f-parts", `${n.parts} parts`); fill(".f-diode", n.diode); }, undefined, "<0.15");
        tl.to({}, { duration: 2.1 });
        tl.to([sch[k], brd[k]], { opacity: 0, duration: 0.4 });
        tl.call(() => labelOf(n.name)?.classList.remove("on"), undefined, "<");
        tl.call(() => reset(k));
      });

      const io = new IntersectionObserver(([e]) => (e.isIntersecting ? tl.resume() : tl.pause()));
      io.observe(hero);
      return () => io.disconnect();
    }, hero);
    return () => ctx.revert();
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

      <div className="wrap relative z-[2] grid items-center gap-10 pb-14 sm:gap-12 sm:pb-16 pt-[100px] min-[861px]:pt-[118px] lg:min-h-[min(100svh,940px)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-12 lg:pb-20 xl:gap-16">
        <div className="text-center lg:text-left">
          <span className="h-fade mb-5 inline-flex items-center gap-2 rounded-full border border-teal-300/25 bg-teal-950/60 px-3.5 py-1.5 text-[.8rem] text-teal-200 sm:mb-6 sm:text-[.85rem]" style={{ "--n": 0 } as React.CSSProperties}>
            <i className="pulse-dot h-2 w-2 rounded-full bg-teal-400 shadow-[0_0_12px_#2dd4bf]" />For mobile repair technicians
          </span>
          <h1 className="mb-5 text-balance text-[clamp(2.35rem,10vw,3.2rem)] font-bold leading-[1.04] tracking-[-0.035em] sm:mb-6 sm:text-[clamp(3rem,7vw,4.6rem)] lg:text-[clamp(3rem,4.6vw,4.5rem)]">
            <span className="block overflow-hidden pb-[.06em]"><span className="h-line">Every repair has a solution.</span></span>
            <span className="block overflow-hidden pb-[.12em]"><span className="h-line l2 hero-shine">Find it faster.</span></span>
          </h1>
          <p className="h-fade mx-auto mb-8 max-w-[560px] text-[1.02rem] font-light text-teal-100/90 sm:text-[1.15rem] lg:mx-0" style={{ "--n": 1 } as React.CSSProperties}>
            Schematics and boardviews from one cloud library, with a schematic viewer and a board viewer that work together on one Windows screen.
          </p>
          <div className="h-fade flex justify-center gap-2.5 sm:gap-3.5 lg:justify-start" style={{ "--n": 2 } as React.CSSProperties}>
            <Link to="/#download" className="btn btn-primary flex-1 px-4 shadow-[0_10px_30px_-8px_rgba(45,212,191,.6)] max-[380px]:text-[.92rem] sm:flex-none sm:px-[26px]">Download free →</Link>
            <Link to="/#features" className="btn btn-ghost flex-1 px-4 max-[380px]:text-[.92rem] sm:flex-none sm:px-[26px]">See the tools</Link>
          </div>
          <ul className="h-fade mt-6 flex flex-wrap justify-center gap-x-4 gap-y-2 text-[.86rem] sm:mt-7 sm:gap-x-5 sm:text-[.9rem] text-teal-100/80 lg:justify-start" style={{ "--n": 3 } as React.CSSProperties}>
            {TRUST.map((t) => (
              <li key={t} className="flex items-center gap-2">
                <svg viewBox="0 0 24 24" className="h-4 w-4 text-teal-300" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                {t}
              </li>
            ))}
          </ul>
        </div>
        <HeroApp />
      </div>
    </section>
  );
}
