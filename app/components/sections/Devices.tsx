import { useEffect, useRef } from "react";
import { Link } from "react-router";

/*
 * "In the library": the four kinds of devices in the Schemax library, told as a scroll story
 * (the design of the sample page device.html).
 *  1. First frame: one Library window shows all four devices.
 *  2. Scrolling dives into the window: it zooms past, the phone moves to the LEFT and its text comes in on the right.
 *  3. Each further step brings the next device in on the other side: laptop right, drone left, graphics card right.
 * Scrolling back up plays it in reverse. Phones: device on top, dots under it, text below.
 * The pre-rendered page (and "reduce motion") shows the same content as a plain list, so nothing depends on the script.
 * Drawings: SVG + CSS (.dv-* in app/styles/art.css). Layout and motion: .dd-* in art.css and the effect below.
 */

const PHONE = (
  <svg viewBox="0 0 200 140" className="dv-svg" aria-hidden="true">
    <rect x="66" y="8" width="68" height="124" rx="14" className="dv-shell" />
    <rect x="73" y="18" width="54" height="104" rx="7" className="dv-screen" />
    <path className="dv-line" d="M82 28v16h10M118 28v16h-10M82 112V92h10M118 112V92h-10M100 28v26M100 82v30M80 68h12M108 68h12" />
    <path className="dv-flow" d="M82 28v16h10M118 112V92h-10M100 82v30M80 68h12" />
    <path className="dv-flow dv-flow-2" d="M118 28v16h-10M82 112V92h10M100 28v26M108 68h12" />
    <rect x="90" y="56" width="20" height="24" rx="3" className="dv-chip" />
    <circle cx="100" cy="68" r="2.6" className="dv-led" />
    <rect x="93" y="12" width="14" height="2.4" rx="1.2" className="dv-dim" />
  </svg>
);

const LAPTOP = (
  <svg viewBox="0 0 200 140" className="dv-svg" aria-hidden="true">
    <rect x="38" y="16" width="124" height="80" rx="8" className="dv-shell" />
    <rect x="45" y="23" width="110" height="66" rx="4" className="dv-screen" />
    <path className="dv-line" d="M56 64h14l4-8 6 16 6-16 6 16 4-8h12M110 46h10v36h-10zM120 56h22M120 72h22M142 56v16" />
    <path className="dv-draw" pathLength={100} d="M56 64h14l4-8 6 16 6-16 6 16 4-8h12M120 56h22v16h-22" />
    <circle cx="142" cy="56" r="2.4" className="dv-led" />
    <path d="M24 100h152l-9 14a6 6 0 0 1-5 3H38a6 6 0 0 1-5-3z" className="dv-shell" />
    <rect x="86" y="103" width="28" height="3" rx="1.5" className="dv-dim" />
  </svg>
);

const DRONE = (
  <svg viewBox="0 0 200 140" className="dv-svg" aria-hidden="true">
    <ellipse cx="100" cy="128" rx="44" ry="5" className="dv-shadow" />
    <g className="dv-hover">
      <path className="dv-arm" d="M100 70 56 46M100 70l44-24M100 70 56 94M100 70l44 24" />
      {[
        [56, 46],
        [144, 46],
        [56, 94],
        [144, 94],
      ].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="7" className="dv-chip" />
          {/* neighbouring propellers turn the opposite way */}
          <g className={`dv-rotor ${i === 1 || i === 2 ? "dv-rotor-rev" : ""}`} style={{ transformOrigin: `${x}px ${y}px` }}>
            <ellipse cx={x} cy={y} rx="26" ry="3.6" className="dv-blade" />
            <ellipse cx={x} cy={y} rx="3.6" ry="26" className="dv-blade" />
          </g>
          <circle cx={x} cy={y} r="2.6" className="dv-hub" />
        </g>
      ))}
      <rect x="84" y="58" width="32" height="24" rx="9" className="dv-shell" />
      <rect x="91" y="64" width="18" height="12" rx="3" className="dv-screen" />
      <circle cx="100" cy="70" r="2.6" className="dv-led dv-blink" />
    </g>
  </svg>
);

const fan = (cx: number, rev = false) => (
  <g>
    <circle cx={cx} cy="64" r="25" className="dv-screen" />
    <g className={`dv-fan ${rev ? "dv-rotor-rev" : ""}`} style={{ transformOrigin: `${cx}px 64px` }}>
      {[0, 72, 144, 216, 288].map((a) => (
        <path key={a} d={`M${cx} 64c4-6 13-9 19-6-3 7-11 10-19 6z`} transform={`rotate(${a} ${cx} 64)`} className="dv-blade" />
      ))}
    </g>
    <circle cx={cx} cy="64" r="5" className="dv-hub" />
  </g>
);

const GPU = (
  <svg viewBox="0 0 200 140" className="dv-svg" aria-hidden="true">
    <rect x="12" y="30" width="7" height="72" rx="2" className="dv-dim" />
    <rect x="20" y="30" width="164" height="68" rx="10" className="dv-shell" />
    {fan(64)}
    {fan(140, true)}
    <path d="M44 98h88v9H44z" className="dv-gold" />
    <path className="dv-pins" d="M50 99v7M56 99v7M62 99v7M68 99v7M74 99v7M80 99v7M86 99v7M92 99v7M98 99v7M104 99v7M110 99v7M116 99v7M122 99v7M128 99v7" />
    <path className="dv-air" d="M188 48h8M188 64h10M188 80h8" />
  </svg>
);

/** at: where the label sits, as a share of the device box (x of its width, y of its height). */
const DEVICES = [
  {
    name: "Mobile phones", art: PHONE, h: "Every phone board, by brand and model.",
    p: "Find the brand, open the model, and the schematic and the boardview are both there, ready to search side by side.",
    pts: ["Brand → model → board", "Schematic and boardview together", "Diode readings on boards that include them"],
    chips: [["PMIC", -0.1, 0.14], ["Charging IC", 0.78, 0.4], ["Battery connector", 0.04, 0.72]] as const,
  },
  {
    name: "Desktops & laptops", art: LAPTOP, h: "Motherboards, from power rails to test points.",
    p: "Laptop and desktop boards in the same library: follow a rail from the charger to the CPU without guessing.",
    pts: ["Laptop and desktop motherboards", "Search nets and parts", "Trace a power rail across pages"],
    chips: [["Power rails", 0.7, 0.08], ["CPU / chipset", -0.08, 0.4], ["Charger circuit", 0.64, 0.78]] as const,
  },
  {
    name: "Drones", art: DRONE, h: "Flight controllers and main boards.",
    p: "Drone boards with the same search and net tracing you use on phones, so a dead motor output is quick to follow.",
    pts: ["Flight controller and main boards", "Same search and net tracing", "Board view with layers"],
    chips: [["Flight controller", -0.08, 0.12], ["ESC", 0.78, 0.3], ["Motor outputs", 0.58, 0.78]] as const,
  },
  {
    name: "Graphics cards", art: GPU, h: "GPU boards: power stages, memory, outputs.",
    p: "Graphics card boards in the library too, for no-display and short-circuit faults on the power stage.",
    pts: ["GPU power stages", "Memory and display outputs", "Search parts and nets"],
    chips: [["VRM", -0.06, 0.06], ["GDDR memory", 0.68, 0.16], ["Display outputs", 0.3, 0.82]] as const,
  },
];

/* Timeline, in screen heights of scrolling: first frame, dive in (device 1 to the left), then per device a short
   hold and a change. Kept short so one or two flicks of the wheel move to the next device. */
const HOLD0 = 0.3, DIVE = 0.55, HOLD = 0.45, SWAP = 0.4;
const N = DEVICES.length;
const diveA = HOLD0, diveB = HOLD0 + DIVE;
const inA = (i: number) => (i === 0 ? diveA : diveB + HOLD + (i - 1) * (SWAP + HOLD));
const inB = (i: number) => (i === 0 ? diveB : inA(i) + SWAP);
const outA = (i: number) => (i < N - 1 ? inA(i + 1) : 1e9); // the last device stays (finite keeps the maths valid)
const TOTAL = inB(N - 1) + HOLD;

const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));

const BASE = 400; // .dd-dev width in CSS px before it is scaled
const BOX = 0.8; // .dd-dev height / width: drawing 200:140 (0.7) + its 40 px name (0.1)

export function Devices() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dive = root.current;
    if (!dive || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return; // the plain list stays
    const stage = dive.querySelector<HTMLElement>(".dd-stage")!;
    const intro = dive.querySelector<HTMLElement>(".dd-intro")!;
    const frame = dive.querySelector<HTMLElement>(".dd-frame")!;
    const dotsBox = dive.querySelector<HTMLElement>(".dd-dots")!;
    const skip = dive.querySelector<HTMLElement>(".dd-skip")!;
    const dots = [...dotsBox.querySelectorAll<HTMLButtonElement>("button")];
    const scenes = [...dive.querySelectorAll<HTMLElement>(".dd-scene")].map((el, i) => ({
      left: i % 2 === 0,
      dev: el.querySelector<HTMLElement>(".dd-dev")!,
      cap: el.querySelector<HTMLElement>(".dd-cap")!,
      txt: el.querySelector<HTMLElement>(".dd-txt")!,
      chips: [...el.querySelectorAll<HTMLElement>(".dd-chip")].map((c, k) => ({ el: c, at: DEVICES[i].chips[k] })),
    }));
    // Turning the list into the scroll story makes the section much taller. Keep what is below it where it was
    // (for example #features after a link from another page, or the spot a reload returns to): the browser's own
    // scroll anchoring is off for this one change (it over-corrected), and the growth is scrolled by hand below.
    const html = document.documentElement;
    const endBefore = dive.getBoundingClientRect().bottom;
    html.style.overflowAnchor = "none";
    dive.classList.add("live");

    type Rect = { x: number; y: number; w: number };
    let W = 0, H = 0, mobile = false;
    let L: { introY: number; fx: number; fy: number; fw: number; fh: number; grid: Rect[]; focus: Rect[]; text: (Rect & { mid: number })[]; dotsY: number } | null = null;

    /** Where everything goes for this screen size (H is the screen below the site header). */
    const layout = () => {
      W = stage.clientWidth;
      H = stage.clientHeight;
      mobile = W < 760;
      dive.style.height = `${(TOTAL + 1) * H}px`;
      intro.style.width = `${W}px`;
      const introY = mobile ? Math.max(14, H * 0.04) : H * 0.07;
      // the Library window under the title
      const fy = introY + intro.offsetHeight + (mobile ? 16 : 28);
      const fw = Math.min(1120, W * (mobile ? 0.92 : 0.86));
      const fh = Math.max(170, Math.min(H - fy - (mobile ? 18 : 36), mobile ? fw * 1.02 : fw * 0.38));
      const fx = (W - fw) / 2;
      const cols = mobile ? 2 : 4, rows = mobile ? 2 : 1, pad = mobile ? 10 : 22, bar = 38;
      const cw = (fw - pad * (cols + 1)) / cols, ch = (fh - bar - pad * (rows + 1)) / rows;
      const grid = DEVICES.map((_, i) => {
        const c = i % cols, r = Math.floor(i / cols);
        const w = Math.min(cw, ch / BOX);
        return { x: fx + pad + c * (cw + pad) + (cw - w) / 2, y: fy + bar + pad + r * (ch + pad) + (ch - w * BOX) / 2, w };
      });
      // the device in focus: left or right half; phones: on top, full width
      const mw = Math.min(W - 32, (H * 0.36) / 0.7, 520);
      const focus = scenes.map((s) => {
        if (mobile) return { x: (W - mw) / 2, y: Math.max(10, H * 0.02), w: mw };
        const w = Math.min(W * 0.42, (H * 0.68) / BOX, 620);
        return { x: (s.left ? W * 0.28 : W * 0.72) - w / 2, y: H * 0.47 - (w * BOX) / 2, w };
      });
      // phones: the dots right under the drawing, then the text
      const artBottom = mobile ? focus[0].y + mw * 0.7 : 0;
      const dotsY = mobile ? artBottom + 10 : H - dotsBox.offsetHeight - 22;
      const textTop = mobile ? dotsY + dotsBox.offsetHeight + 12 : 0;
      const text = scenes.map((s) => {
        if (mobile) return { x: 20, y: textTop, w: W - 40, mid: 0 };
        const w = Math.min(W * 0.36, 500);
        return { x: s.left ? W * 0.56 : W * 0.44 - w, y: 0, w, mid: H * 0.47 };
      });
      scenes.forEach((s, i) => {
        s.txt.style.width = `${text[i].w}px`;
        // short phones: drop the paragraph, then the button, so the text never runs under the screen edge
        s.txt.classList.remove("tight", "tighter");
        if (mobile) {
          const room = H - textTop - 12;
          if (s.txt.offsetHeight > room) s.txt.classList.add("tight");
          if (s.txt.offsetHeight > room) s.txt.classList.add("tighter");
        }
      });
      frame.style.width = `${fw}px`;
      frame.style.height = `${fh}px`;
      L = { introY, fx, fy, fw, fh, grid, focus, text, dotsY };
    };

    const put = (el: HTMLElement, x: number, y: number, s: number, o: number) => {
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${s.toFixed(4)})`;
      el.style.opacity = o.toFixed(3);
      el.style.visibility = o < 0.01 ? "hidden" : "visible";
    };

    const render = (p: number) => {
      if (!L) return;
      // title: leaves upwards as the dive starts
      const d = ease(span(p, diveA, diveB));
      const ti = ease(span(p, diveA, diveA + 0.35));
      put(intro, 0, L.introY - ti * 50, 1, 1 - ti);

      // the Library window zooms towards you and fades, as if you go inside it
      const zoom = 1 + d * 1.6;
      const fcx = L.fx + L.fw / 2, fcy = L.fy + L.fh / 2;
      put(frame, fcx - (L.fw / 2) * zoom, fcy - (L.fh / 2) * zoom + d * 40, zoom, 1 - clamp((d - 0.05) / 0.45));

      scenes.forEach((s, i) => {
        const g = L!.grid[i], f = L!.focus[i];
        const side = s.left ? -1 : 1;
        let x: number, y: number, w: number, o: number, cap: number;
        if (i === 0) {
          // the phone: from its place in the window to the left half
          x = mix(g.x, f.x, d); y = mix(g.y, f.y, d); w = mix(g.w, f.w, d); o = 1; cap = 1 - clamp(d * 2.5);
        } else if (p < inA(i)) {
          // the others: in the window, then they sink and fade as you dive in
          x = g.x + g.w * 0.1 * d; y = g.y + 50 * d; w = g.w * (1 - 0.2 * d); o = 1 - clamp(d * 2.2); cap = 1 - clamp(d * 2.5);
        } else {
          // its turn: slides in from its own side
          const t = ease(span(p, inA(i), inB(i)));
          x = f.x + side * W * 0.35 * (1 - t); y = f.y + 24 * (1 - t); w = f.w * mix(0.84, 1, t); o = t; cap = 0;
        }
        if (p > outA(i)) {
          // the next device comes: this one leaves to its own side
          const t = ease(span(p, outA(i), outA(i) + SWAP));
          x = mix(x, f.x + side * W * 0.38, t); y = mix(y, f.y - 24, t); w = mix(w, f.w * 0.84, t); o = Math.min(o, 1 - t);
        }
        put(s.dev, x, y, w / BASE, o);
        s.cap.style.opacity = cap.toFixed(3);

        // text: in near the end of the device's arrival, out at the start of the next change
        const tin = ease(span(p, inB(i) - 0.25, inB(i)));
        const tout = ease(span(p, outA(i), outA(i) + SWAP * 0.5));
        const to = tin * (1 - tout);
        const T = L!.text[i];
        const ty = mobile ? T.y : T.mid - s.txt.offsetHeight / 2;
        const dx = mobile ? side * 24 : side * -40;
        put(s.txt, T.x + dx * (1 - tin) - dx * tout, ty + 20 * (1 - tin), 1, to);
        s.txt.classList.toggle("on", to > 0.5);

        // labels around the device, one after another
        s.chips.forEach((c, k) => {
          const ci = ease(span(p, inB(i) - 0.15 + k * 0.06, inB(i) + 0.05 + k * 0.06));
          const cw = c.el.offsetWidth;
          const cx = Math.max(8, Math.min(W - cw - 8, x + c.at[1] * w));
          const cy = y + c.at[2] * w * (mobile ? 0.7 : BOX);
          put(c.el, cx, cy + 10 * (1 - ci), 0.85 + 0.15 * ci, ci * (1 - tout));
        });
      });

      // dots: which device is on screen
      const active = p < diveB - 0.25 ? -1 : scenes.reduce((a, _, i) => (p >= inA(i) + SWAP / 2 ? i : a), 0);
      dots.forEach((b, i) => {
        b.classList.toggle("on", i === active);
        b.setAttribute("aria-current", i === active ? "step" : "false");
      });
      const dotsO = clamp((p - (diveB - 0.35)) / 0.25);
      put(dotsBox, W / 2 - dotsBox.offsetWidth / 2, L.dotsY, 1, dotsO);

      // "Skip": once the story has started, a quick way past it (desktop: top right; phones: beside the dots)
      const sk = clamp((p - 0.1) / 0.15) * (1 - clamp((p - (TOTAL - 0.25)) / 0.15));
      const sx = W - skip.offsetWidth - (mobile ? 14 : 24);
      const sy = mobile ? L.dotsY + (dotsBox.offsetHeight - skip.offsetHeight) / 2 : 16;
      put(skip, sx, sy, 1, sk);
    };

    // Scroll → progress (in screen heights), smoothed a little so the motion glides.
    let target = 0, now = 0, last = 0, raf = 0;
    const read = () => {
      // (not stage.offsetTop: once the stage sticks, that grows with the scroll and would count it twice)
      const top = dive.getBoundingClientRect().top;
      const hd = parseFloat(getComputedStyle(stage).top) || 0; // the stage sticks just below the site header
      target = Math.max(0, Math.min(TOTAL, (hd - top) / H));
    };
    const tick = (ms: number) => {
      const dt = last ? Math.min(0.05, (ms - last) / 1000) : 0.016;
      last = ms;
      now += (target - now) * (1 - Math.exp(-dt * 16));
      if (Math.abs(target - now) < 0.0005) now = target;
      render(now);
      raf = now === target ? 0 : requestAnimationFrame(tick);
    };
    const kick = () => {
      read();
      if (!raf) {
        last = 0;
        raf = requestAnimationFrame(tick);
      }
    };
    const resize = () => {
      layout();
      read();
      now = target;
      render(now);
    };

    // A dot jumps to the middle of that device's turn.
    const jump = dots.map((b, i) => {
      const go = () => {
        const hd = parseFloat(getComputedStyle(stage).top) || 0;
        const y = window.scrollY + dive.getBoundingClientRect().top - hd + (inB(i) + HOLD / 2) * H;
        window.scrollTo({ top: y, behavior: "smooth" });
      };
      b.addEventListener("click", go);
      return () => b.removeEventListener("click", go);
    });

    const ro = new ResizeObserver(resize);
    ro.observe(stage);
    window.addEventListener("scroll", kick, { passive: true });
    document.fonts?.ready.then(resize);
    resize();
    const grow = dive.getBoundingClientRect().bottom - endBefore;
    const hashEl = location.hash ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
    if (hashEl && !dive.contains(hashEl) && dive.compareDocumentPosition(hashEl) & Node.DOCUMENT_POSITION_FOLLOWING) {
      // a link to a section below this one (/#features): land on it exactly
      hashEl.scrollIntoView({ block: "start", behavior: "instant" });
    } else if (grow && endBefore < window.innerHeight / 2) {
      // the visitor is looking at what comes after this section: keep it where it was
      window.scrollBy({ top: grow, behavior: "instant" });
    }
    const anchorBack = requestAnimationFrame(() => { html.style.overflowAnchor = ""; });
    return () => {
      cancelAnimationFrame(anchorBack);
      html.style.overflowAnchor = "";
      ro.disconnect();
      window.removeEventListener("scroll", kick);
      jump.forEach((off) => off());
      cancelAnimationFrame(raf);
      dive.classList.remove("live");
      dive.style.height = "";
      [intro, frame, dotsBox, skip, ...scenes.flatMap((s) => [s.dev, s.txt, ...s.chips.map((c) => c.el)])].forEach((el) => {
        el.style.transform = el.style.opacity = el.style.visibility = el.style.width = el.style.height = "";
      });
    };
  }, []);

  return (
    <section id="devices" aria-label="Devices in the Schemax library" className="dd-band">
      <div ref={root} className="dd">
        <div className="dd-stage">
          <div className="dd-intro">
            <span className="eyebrow !text-teal-300">In the library</span>
            <h2 className="h2 mx-auto mb-2.5 max-w-[820px] text-white">Boards for every device on your bench.</h2>
            <p className="mx-auto max-w-[640px] text-[1.05rem] font-light text-teal-100 sm:text-[1.1rem]">
              One cloud library for the devices technicians repair most. Open the model, and the schematic and board are there.
            </p>
            <span className="dd-hint" aria-hidden="true">
              <span>↓</span>Scroll to look inside
            </span>
          </div>

          <div className="dd-frame" aria-hidden="true">
            <div className="dd-frame-bar">
              <i />
              <i />
              <i />
              <span>Schemax · Library</span>
            </div>
          </div>

          {DEVICES.map((v, i) => (
            <div key={v.name} className="dd-scene" data-side={i % 2 === 0 ? "left" : "right"}>
              <div className="dd-dev">
                <div className="dv-art">{v.art}</div>
                <div className="dd-cap" aria-hidden="true">{v.name}</div>
              </div>
              <div className="dd-txt">
                <span className="dd-num">
                  <b>{String(i + 1).padStart(2, "0")}</b> / {String(N).padStart(2, "0")} · {v.name}
                </span>
                <h3>{v.h}</h3>
                <p>{v.p}</p>
                <ul>
                  {v.pts.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
                <Link to="/#download" className="dd-more">
                  Get the app <span aria-hidden="true">→</span>
                </Link>
              </div>
              <div className="dd-chips" aria-hidden="true">
                {v.chips.map(([label]) => (
                  <span key={label} className="dd-chip">{label}</span>
                ))}
              </div>
            </div>
          ))}

          <a href="#features" className="dd-skip">
            Skip <span aria-hidden="true">↓</span>
          </a>

          <nav className="dd-dots" aria-label="Devices">
            {DEVICES.map((v) => (
              <button key={v.name} type="button">
                <i />
                <span>{v.name}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>
    </section>
  );
}
