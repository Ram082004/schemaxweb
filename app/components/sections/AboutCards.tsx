import { SITE } from "~/lib/site";
import { Reveal } from "../Reveal";
import { SectionHead } from "./SectionHead";

// Card backgrounds go from deep teal to light. Always the same in both themes.
const BG = [
  "bg-[linear-gradient(150deg,#0a3b38,#042f2e)]",
  "bg-[linear-gradient(150deg,#115e59,#0a3b38)]",
  "bg-[linear-gradient(150deg,#0f766e,#115e59)]",
  "bg-[linear-gradient(150deg,#0d9488,#0f766e)]",
  "bg-[linear-gradient(150deg,#f0fdfa,#ccfbf1)] !text-[#0b1f1e]",
];

const item = "flex items-center gap-3.5 rounded-2xl border border-teal-100/20 bg-white/[.08] px-[18px] py-4 font-medium";
const num = "grid h-9 w-9 flex-none place-items-center rounded-[10px] bg-teal-400 text-teal-950";

const CARDS: { tag: string; h: string; p: string; vis: React.ReactNode }[] = [
  {
    tag: "Our story",
    h: "Built for the repair bench.",
    p: "When a phone comes in dead, you need two things before you touch the board: the schematic and the boardview for that model. No more hunting through folders of PDFs. Sign in, find the model, open it.",
    vis: (
      <div className="relative h-[220px] overflow-hidden rounded-[26px] bg-[linear-gradient(150deg,#0d9488,#042f2e)] lg:h-80" aria-hidden="true">
        <svg viewBox="0 0 400 320" className="absolute inset-0 h-full w-full">
          <rect x="130" y="22" width="140" height="276" rx="26" fill="#042f2e" stroke="#5eead4" strokeWidth="3" />
          <rect x="146" y="44" width="108" height="232" rx="12" fill="#0f766e" />
          <g fill="#134e4a" stroke="#99f6e4" strokeWidth="1.5"><rect x="160" y="60" width="44" height="40" rx="5" /><rect x="214" y="62" width="28" height="22" rx="4" /><rect x="160" y="118" width="80" height="30" rx="5" /><rect x="162" y="168" width="30" height="30" rx="4" /><rect x="204" y="170" width="36" height="52" rx="5" /></g>
          <g stroke="#fcd34d" strokeWidth="2.5" fill="none" strokeDasharray="6 5"><path d="M182 100v18M228 84v34M177 148v20M222 148v22" /></g>
          <g fill="#fcd34d"><circle cx="182" cy="108" r="4" /><circle cx="228" cy="100" r="4" /><circle cx="222" cy="160" r="4" /></g>
          <text x="182" y="85" fill="#ccfbf1" fontSize="11" fontWeight="700" textAnchor="middle" fontFamily="Outfit,sans-serif">CPU</text>
          <text x="200" y="137" fill="#ccfbf1" fontSize="11" fontWeight="700" textAnchor="middle" fontFamily="Outfit,sans-serif">PMIC</text>
          <circle cx="200" cy="160" r="128" fill="none" stroke="rgba(204,251,241,.35)" strokeWidth="2" strokeDasharray="4 8" />
        </svg>
      </div>
    ),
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
          <li key={t} className={item}><b className={num}>✦</b>{t}</li>
        ))}
      </ul>
    ),
  },
  {
    tag: "Community",
    h: "Learn with us on YouTube.",
    p: "Our channel shows real repairs step by step: reading schematics, using BoardView and checking diode values. Subscribe and learn at your own pace.",
    vis: <div><a className="btn btn-primary" href={SITE.youtube} target="_blank" rel="noopener">Watch on YouTube →</a></div>,
  },
];

/**
 * About: five cards. Always dark.
 * The cards stack on top of each other as you scroll, and each one glides in
 * to the centre from the left or the right (alternating) as it arrives.
 */
export function AboutCards({ head = true }: { head?: boolean }) {
  const cards = CARDS.map((c, i) => {
    const light = i === 4;
    const stack =
      "sticky top-[calc(var(--hd-h,106px)+8px+var(--i)*14px)] shadow-[0_-24px_60px_rgba(0,0,0,.35)] min-[861px]:top-[calc(var(--hd-h,106px)+var(--i)*26px)]";
    return (
      <article
        key={c.tag}
        style={{ "--i": i + 1, zIndex: i + 1 } as React.CSSProperties}
        className={`${stack} relative mb-5 grid items-center gap-7 rounded-[26px] border border-teal-100/10 px-5 py-[26px] text-white min-[521px]:rounded-[34px] min-[761px]:mb-7 min-[761px]:p-10 min-[861px]:min-h-[360px] lg:grid-cols-2 lg:gap-10 lg:p-11 ${BG[i]}`}
      >
        <span className={`absolute right-[22px] top-5 text-[.9rem] font-semibold min-[521px]:right-10 min-[521px]:top-[30px] ${light ? "text-teal-700" : "text-teal-100/60"}`}>
          0{i + 1} / 05
        </span>
        <div>
          <span className={`mb-[18px] inline-block rounded-full border px-3.5 py-1.5 text-[.78rem] font-semibold uppercase tracking-[.12em] ${light ? "border-transparent bg-teal-950 text-teal-200" : "border-teal-100/25 bg-white/10"}`}>
            {c.tag}
          </span>
          <h3 className="mb-4 text-[clamp(1.8rem,3.6vw,2.7rem)] leading-[1.08] tracking-[-0.03em]">{c.h}</h3>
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
            title="Five things you should know about us."
            lead="Who we are, why we built it, and how we help technicians fix more phones with less guessing."
          />
        )}
        <Reveal from="sides">{cards}</Reveal>
      </div>
    </section>
  );
}
