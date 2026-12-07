import { BackButton } from "./BackButton";

/**
 * Dark intro band used at the top of inner pages (one <h1> per page), with a capsule Back button top left.
 * `joined`: the next section is dark too (About page), so the band runs straight into it
 * with no rounded corners and no seam. `compact`: less height and a smaller heading (the blog list).
 */
export function PageHead({ eyebrow, title, lead, joined = false, compact = false }: { eyebrow: string; title: React.ReactNode; lead?: string; joined?: boolean; compact?: boolean }) {
  return (
    <section
      className={`relative overflow-hidden bg-[#042f2e] text-white pt-6 min-[761px]:pt-8 ${joined ? "pb-6 min-[761px]:pb-8" : `rounded-b-[28px] min-[761px]:rounded-b-[56px] ${compact ? "pb-12 min-[761px]:pb-14" : "pb-20"}`}`}
    >
      <div
        aria-hidden="true"
        className={`absolute inset-0 ${
          joined
            ? "bg-[radial-gradient(900px_420px_at_85%_0%,rgba(45,212,191,.2),transparent_65%)]"
            : "bg-[radial-gradient(900px_420px_at_85%_0%,rgba(45,212,191,.22),transparent_65%),radial-gradient(700px_380px_at_0%_100%,rgba(15,118,110,.35),transparent_60%)]"
        }`}
      />
      <div className="wrap relative">
        <BackButton className={compact ? "mb-6" : "mb-6 min-[761px]:mb-8"} />
        <span className="eyebrow !block !text-teal-300">{eyebrow}</span>
        <h1 className={`max-w-3xl font-bold leading-tight tracking-tight ${compact ? "text-[2.1rem] md:text-5xl" : "text-4xl md:text-6xl"}`}>{title}</h1>
        {lead && <p className={`max-w-xl text-lg font-light text-teal-100 ${compact ? "mt-4" : "mt-5"}`}>{lead}</p>}
      </div>
    </section>
  );
}
