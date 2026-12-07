import { FAQ } from "~/lib/faq";
import { SITE } from "~/lib/site";
import { Reveal } from "../Reveal";

/** FAQ: bordered accordion cards. The first answer starts open. */
export function FaqList() {
  return (
    <Reveal className="mx-auto grid max-w-[800px] gap-3" stagger={0.05}>
      {FAQ.map((f, i) => (
        <details key={f.q} open={i === 0} className="group rounded-[14px] border border-line bg-surface px-6 transition-colors open:border-teal-400">
          <summary className="flex min-h-11 cursor-pointer list-none items-start justify-between gap-4 py-5 text-[1.08rem] font-semibold [&::-webkit-details-marker]:hidden">
            {f.q}
            <span aria-hidden="true" className="text-[1.4rem] leading-none text-brand group-open:hidden">+</span>
            <span aria-hidden="true" className="hidden text-[1.4rem] leading-none text-brand group-open:inline">–</span>
          </summary>
          <p className="-mt-2 pb-5 text-muted">
            {f.a.includes("YouTube channel") ? (
              <>Our <a href={SITE.youtube} target="_blank" rel="noopener" className="font-medium text-brand underline underline-offset-2">YouTube channel</a>{f.a.replace("Our YouTube channel", "")}</>
            ) : f.a}
          </p>
        </details>
      ))}
    </Reveal>
  );
}
