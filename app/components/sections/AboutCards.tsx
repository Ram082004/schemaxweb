import { Icon } from "../Icon";
import { Reveal } from "../Reveal";
import { SectionHead } from "./SectionHead";

// Card backgrounds go from deep teal to light; the last card is the light one. Same in both themes.
const BG = [
  "bg-[linear-gradient(150deg,#0a3b38,#042f2e)]",
  "bg-[linear-gradient(150deg,#115e59,#0a3b38)]",
  "bg-[linear-gradient(150deg,#0f766e,#115e59)]",
  "bg-[linear-gradient(150deg,#f0fdfa,#ccfbf1)] !text-[#0b1f1e]",
];

const item = "flex items-center gap-3.5 rounded-2xl border border-teal-100/20 bg-white/[.08] px-[18px] py-4 font-medium";
const num = "grid h-9 w-9 flex-none place-items-center rounded-[10px] bg-teal-400 text-teal-950";
// The same rows on the light card.
const itemLight = "flex items-center gap-3.5 rounded-2xl border border-teal-900/10 bg-white/75 px-[18px] py-4 font-medium shadow-[0_8px_22px_rgba(4,47,46,.07)]";
const numLight = "grid h-9 w-9 flex-none place-items-center rounded-[10px] bg-teal-950 text-teal-300";

const CARDS: { tag: string; h: string; p: string; vis: React.ReactNode }[] = [
  {
    tag: "Our story",
    h: "Built for the repair bench.",
    p: "A dead phone lands on your bench. Before you touch the board, you need two things for that model: its schematic and its boardview. Schemax keeps both in one cloud library. Search the model, open it, start measuring.",
    vis: <StoryArt />,
  },
  {
    tag: "Mission",
    h: "The right answer, on the first try.",
    p: "Board-level repair is detective work. Our job is to give you the map, the wiring and the values, so you can go straight to the fault.",
    vis: (
      <ul className="grid gap-3">
        {["Schematic: understand the fault", "BoardView: find it on the board", "Diode: check your meter reading"].map((t, i) => (
          <li key={t} className={item}><b className={num}>{i + 1}</b>{t}</li>
        ))}
      </ul>
    ),
  },
  {
    tag: "Vision",
    h: "Every technician, better equipped.",
    p: "A reference tool you keep open on the bench next to the microscope, for micro-soldering, no-power and no-charge faults, shorts and BGA rework.",
    vis: (
      <div className="grid grid-cols-2 gap-3">
        {[["Cloud", "Library by brand and model"], ["Linked", "Schematic ⇄ board"], ["Tools", "UART Terminal"], ["₹99", "Starter, 1 month"]].map(([b, s]) => (
          <div key={b} className="rounded-[20px] border border-teal-100/20 bg-white/10 p-[22px]">
            <b className="block text-[2.2rem] leading-[1.1]">{b}</b>
            <span className="text-[.92rem] text-teal-100">{s}</span>
          </div>
        ))}
      </div>
    ),
  },
  {
    tag: "Values",
    h: "How we work.",
    p: "The rules behind every board file, guide and video we publish.",
    vis: (
      <ul className="grid gap-3">
        {["Accurate board data", "Speed at the bench", "Secure, protected files", "Teach, don't hide"].map((t) => (
          <li key={t} className={itemLight}><b className={numLight}>✦</b>{t}</li>
        ))}
      </ul>
    ),
  },
];

const TOTAL = String(CARDS.length).padStart(2, "0");

/**
 * About: four cards. Always dark, the last one light.
 * The cards stack on top of each other as you scroll, and each one glides in
 * to the centre from the left or the right (alternating) as it arrives.
 */
export function AboutCards({ head = true }: { head?: boolean }) {
  const H = head ? "h3" : "h2"; // the next heading level under the section title (or the page title)
  const cards = CARDS.map((c, i) => {
    const light = i === CARDS.length - 1;
    const stack =
      "sticky top-[calc(var(--hd-h,106px)+8px+var(--i)*14px)] shadow-[0_-24px_60px_rgba(0,0,0,.35)] min-[861px]:top-[calc(var(--hd-h,106px)+var(--i)*26px)]";
    return (
      <article
        key={c.tag}
        style={{ "--i": i + 1, zIndex: i + 1 } as React.CSSProperties}
        className={`${stack} relative mb-5 grid items-center gap-7 rounded-[26px] border border-teal-100/10 px-5 py-[26px] text-white min-[521px]:rounded-[34px] min-[761px]:mb-7 min-[761px]:p-10 min-[861px]:min-h-[360px] lg:grid-cols-2 lg:gap-10 lg:p-11 lg:pt-[68px] ${BG[i]}`}
      >
        <span className={`absolute right-[22px] top-5 text-[.9rem] font-semibold min-[521px]:right-10 min-[521px]:top-[30px] ${light ? "text-teal-700" : "text-teal-100/60"}`}>
          {String(i + 1).padStart(2, "0")} / {TOTAL}
        </span>
        <div>
          <span className={`mb-[18px] inline-block rounded-full border px-3.5 py-1.5 text-[.78rem] font-semibold uppercase tracking-[.12em] ${light ? "border-transparent bg-teal-950 text-teal-200" : "border-teal-100/25 bg-white/10"}`}>
            {c.tag}
          </span>
          <H className="mb-4 text-[clamp(1.8rem,3.6vw,2.7rem)] leading-[1.08] tracking-[-0.03em]">{c.h}</H>
          <p className={`text-[1.08rem] ${light ? "text-[#42514f]" : "font-light text-teal-100"}`}>{c.p}</p>
        </div>
        {c.vis}
      </article>
    );
  });

  return (
    <section id="about" className={`relative z-[1] overflow-x-clip rounded-b-[28px] bg-[#042f2e] pb-8 text-white min-[761px]:rounded-b-[56px] min-[761px]:pb-12 ${head ? "pt-14 min-[761px]:pt-20" : "pt-4"}`}>
      <div className="wrap">
        {head && (
          <SectionHead
            dark
            eyebrow="About Schemax Schematics"
            title="Four things you should know about us."
            lead="Who we are, why we built it, and how we help technicians fix more phones with less guessing."
          />
        )}
        <Reveal from="sides">{cards}</Reveal>
      </div>
    </section>
  );
}

/**
 * Card 1 picture: the Schemax window. A model is typed, its schematic and boardview are found,
 * and the same net lights up on both. Looping CSS animation (.story-* in app.css), still for "reduce motion".
 */
function StoryArt() {
  return (
    <div aria-hidden="true" className="relative overflow-hidden rounded-[22px] bg-[linear-gradient(150deg,#0d9488,#042f2e)] p-3 min-[521px]:rounded-[26px] min-[521px]:p-5 lg:p-6">
      <span className="absolute -right-12 -top-12 h-44 w-44 rounded-full bg-teal-300/25 blur-3xl" />
      <div className="relative overflow-hidden rounded-2xl border border-teal-100/20 bg-[#03201f]/90 shadow-[0_30px_60px_-25px_rgba(0,0,0,.7)]">
        <div className="flex items-center gap-1.5 border-b border-teal-100/10 px-3.5 py-2.5">
          <i className="h-2.5 w-2.5 rounded-full bg-[#f87171]" />
          <i className="h-2.5 w-2.5 rounded-full bg-[#fbbf24]" />
          <i className="h-2.5 w-2.5 rounded-full bg-[#34d399]" />
          <span className="ml-2 text-[.68rem] font-semibold tracking-[.14em] text-teal-100/60">SCHEMAX</span>
        </div>
        <div className="grid gap-2.5 p-3 min-[521px]:p-4">
          <div className="flex items-center gap-2 rounded-xl border border-teal-300/35 bg-white/[.06] px-3 py-2 text-[.86rem] text-white">
            <Icon name="search" className="h-4 w-4 flex-none text-teal-300" />
            <span className="story-type whitespace-nowrap">iPhone 13 Pro</span>
            <i className="story-caret -ml-1 h-4 w-[2px] rounded bg-teal-300" />
          </div>
          <div className="story-found flex flex-wrap items-center gap-1.5 rounded-xl bg-teal-400/10 px-3 py-2 text-[.74rem]">
            <b className="mr-auto font-semibold text-white max-[520px]:hidden">iPhone 13 Pro</b>
            <span className="rounded-full bg-teal-400 px-2 py-0.5 font-semibold text-teal-950">✓ Schematic</span>
            <span className="rounded-full bg-teal-400 px-2 py-0.5 font-semibold text-teal-950">✓ BoardView</span>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <figure className="m-0">
              <svg viewBox="0 0 160 100" className="block w-full rounded-lg bg-[#0a3b38]">
                <g stroke="rgba(153,246,228,.45)" strokeWidth="1.6" fill="none">
                  <path d="M8 30h50M8 70h50M102 70h28v14h22" />
                  <path d="M20 30l3-5 4 10 4-10 4 10 4-10 3 5" />
                  <path d="M30 70v12m-6 0h12m-9 4h6" />
                </g>
                <rect x="58" y="20" width="44" height="60" rx="5" fill="#042f2e" stroke="#5eead4" strokeWidth="1.6" />
                <text x="80" y="54" fill="#ccfbf1" fontSize="11" fontWeight="700" textAnchor="middle" fontFamily="Outfit,sans-serif">U2</text>
                <path className="story-net" d="M102 30h50" stroke="#fcd34d" strokeWidth="2.6" fill="none" strokeLinecap="round" />
                <circle className="story-lit" cx="102" cy="30" r="3" fill="#fcd34d" />
                <text x="128" y="23" fill="#fcd34d" fontSize="8" fontWeight="700" textAnchor="middle" fontFamily="Outfit,sans-serif" className="story-lit">VBUS</text>
              </svg>
              <figcaption className="mt-1.5 text-center text-[.62rem] font-semibold uppercase tracking-[.14em] text-teal-100/60">Schematic</figcaption>
            </figure>
            <figure className="m-0">
              <svg viewBox="0 0 160 100" className="block w-full rounded-lg bg-[#0a3b38]">
                <rect x="8" y="8" width="144" height="84" rx="12" fill="#0f5f59" stroke="rgba(153,246,228,.45)" strokeWidth="1.6" />
                <g fill="#134e4a" stroke="#99f6e4" strokeWidth="1.2">
                  <rect x="22" y="20" width="40" height="34" rx="4" />
                  <rect x="74" y="22" width="26" height="18" rx="3" />
                  <rect x="110" y="20" width="30" height="26" rx="3" />
                  <rect x="24" y="64" width="22" height="16" rx="3" />
                  <rect x="96" y="58" width="44" height="24" rx="4" />
                </g>
                <path className="story-net" d="M62 37h22v22h14" stroke="#fcd34d" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                <circle className="story-pad" cx="98" cy="59" r="4" fill="#fcd34d" />
              </svg>
              <figcaption className="mt-1.5 text-center text-[.62rem] font-semibold uppercase tracking-[.14em] text-teal-100/60">BoardView</figcaption>
            </figure>
          </div>
        </div>
      </div>
    </div>
  );
}
