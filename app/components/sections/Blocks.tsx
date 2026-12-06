import { STEPS } from "~/lib/site";
import { Reveal } from "../Reveal";
import { SectionHead } from "./SectionHead";

// Divider lines between the steps for 1, 2 and 4 columns.
const DIV = [
  "border-b sm:border-r lg:border-b-0",
  "border-b lg:border-b-0 lg:border-r",
  "border-b sm:border-b-0 sm:border-r",
  "",
];

/**
 * Process: four numbered steps in one teal-outlined container, split by divider lines.
 * `slide` brings the steps in from the left and right (About page).
 */
export function Process({ slide = false }: { slide?: boolean }) {
  return (
    <section id="process" className="section">
      <div className="wrap">
        <SectionHead eyebrow="Process" title={<>From "dead phone" to the exact pin</>} />
        <Reveal
          from={slide ? "sides" : "below"}
          className="grid overflow-hidden rounded-[26px] border-[1.5px] border-teal-500/70 bg-surface shadow-[0_0_0_4px_rgba(45,212,191,.08),0_18px_44px_rgba(13,148,136,.12)] sm:grid-cols-2 lg:grid-cols-4 dark:border-teal-400/55 dark:shadow-[0_0_0_4px_rgba(45,212,191,.06),0_18px_44px_rgba(0,0,0,.3)]"
        >
          {STEPS.map((s, i) => (
            <div key={s.t} className={`group relative border-teal-500/30 p-6 dark:border-teal-400/25 transition-colors hover:bg-soft lg:p-7 ${DIV[i]}`}>
              <div className="mb-4 flex items-center gap-3">
                <span className="grid h-11 w-11 flex-none place-items-center rounded-full border-2 border-teal-400 text-[1rem] font-bold text-brand transition-colors group-hover:bg-teal-400 group-hover:text-teal-950">
                  0{i + 1}
                </span>
                {i < STEPS.length - 1 && <span aria-hidden="true" className="hidden h-px flex-1 bg-[linear-gradient(90deg,var(--color-teal-400),transparent)] lg:block" />}
              </div>
              <h3 className="text-[1.15rem]">{s.t}</h3>
              <p className="mt-1.5 text-[.97rem] text-muted">{s.d}</p>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
