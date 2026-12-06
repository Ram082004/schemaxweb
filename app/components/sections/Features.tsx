import { Link } from "react-router";
import { FEATURES } from "~/lib/site";
import { Reveal } from "../Reveal";
import { FeatureArt } from "./FeatureArt";
import { SectionHead } from "./SectionHead";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Features: Layered Stack (compact). A picture with a text card overlapping it, alternating sides.
 * On scroll the picture slides in from its side and the card from the other (Reveal "split").
 * Phones: a smaller picture with a compact card overlapping its bottom edge.
 */
export function Features() {
  // overflow-x-clip: the text cards slide in from the side; until then they must not widen the page on phones.
  return (
    <section id="features" className="section overflow-x-clip">
      <div className="wrap">
        <SectionHead eyebrow="Features" title="Two views of one board." lead="The schematic to understand the fault and the board to find it, linked on one screen." />
        <Reveal from="split" className="grid gap-7 min-[761px]:gap-12 lg:gap-14">
          {FEATURES.map((f, i) => {
            const r = i % 2 === 1;
            return (
              <div key={f.k} className="group relative lg:flex lg:min-h-[380px] lg:items-center">
                {/* soft panel behind the picture */}
                <div aria-hidden="true" className={`absolute -top-5 z-0 hidden h-[78%] w-[45%] rounded-[30px] border border-line bg-soft lg:block ${r ? "-right-5" : "-left-5"}`} />

                {/* Picture. The wrapper sets size and side (.fimg's own margin rule would override margin classes). */}
                <div className={`relative z-[1] mx-auto w-[86%] max-w-[560px] sm:w-full lg:w-[54%] lg:max-w-none ${r ? "lg:ml-auto lg:mr-0" : "lg:ml-0 lg:mr-auto"}`}>
                  <div data-reveal="a">
                    <FeatureArt k={f.k} alt={f.alt} className="w-full !rounded-[18px] !p-[5%] shadow-[0_20px_50px_rgb(var(--sx-shadow)/.18)] sm:!rounded-[22px] sm:!p-[7%] sm:shadow-[0_28px_70px_rgb(var(--sx-shadow)/.2)]" />
                  </div>
                </div>

                {/* Text card. The outer box positions it (desktop: centred on the picture's edge); the inner box animates. */}
                <div
                  className={`relative z-[2] -mt-6 sm:mx-auto sm:-mt-12 sm:max-w-[520px] lg:absolute lg:top-1/2 lg:m-0 lg:w-[48%] lg:max-w-none lg:-translate-y-1/2 lg:transition-[translate] lg:duration-500 lg:group-hover:-translate-y-[54%] ${r ? "lg:left-0" : "lg:right-0"}`}
                >
                  <div data-reveal="b" className="relative rounded-[18px] border border-line bg-surface px-4 py-4 shadow-soft sm:rounded-[22px] sm:p-7">
                    <span aria-hidden="true" className="absolute right-4 top-3 text-[1.9rem] font-extrabold leading-none text-brand-soft sm:right-6 sm:top-4 sm:text-[2.8rem]">{pad(i + 1)}</span>
                    <span className="eyebrow !mb-1.5 !text-[.72rem] sm:!mb-2 sm:!text-[.8rem]">{f.name}</span>
                    <h3 className="mb-1.5 pr-12 text-[1.2rem] sm:mb-2.5 sm:pr-14 sm:text-[clamp(1.35rem,2.2vw,1.8rem)]">{f.h}</h3>
                    <p className="mb-3 text-[.9rem] leading-relaxed text-muted sm:mb-4 sm:text-[.98rem]">{f.d}</p>
                    <ul className="grid gap-1.5 sm:mb-4 sm:gap-2">
                      {f.pts.map((p) => (
                        <li key={p} className="flex items-start gap-2 text-[.86rem] font-medium sm:gap-2.5 sm:text-[.94rem]">
                          <span aria-hidden="true" className="mt-[2px] grid h-[18px] w-[18px] flex-none place-items-center rounded-md bg-teal-400 text-[.65rem] font-black text-teal-950 sm:mt-[3px] sm:h-5 sm:w-5 sm:text-[.7rem]">✓</span>
                          {p}
                        </li>
                      ))}
                    </ul>
                    <Link to="/#download" className="group/m inline-flex min-h-10 items-center gap-2 text-[.95rem] font-semibold text-brand max-sm:hidden">
                      Get the app <span className="transition group-hover/m:translate-x-1">→</span>
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </Reveal>
      </div>
    </section>
  );
}
