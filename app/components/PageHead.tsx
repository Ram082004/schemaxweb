/**
 * Dark intro band used at the top of inner pages (one <h1> per page).
 * `joined`: the next section is dark too (About page), so the band runs straight into it
 * with no rounded corners and no seam.
 */
export function PageHead({ eyebrow, title, lead, joined = false }: { eyebrow: string; title: React.ReactNode; lead?: string; joined?: boolean }) {
  return (
    <section
      className={`relative overflow-hidden bg-[#042f2e] pt-20 text-white ${joined ? "pb-6 min-[761px]:pb-8" : "rounded-b-[28px] pb-20 min-[761px]:rounded-b-[56px]"}`}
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
        <span className="eyebrow !text-teal-300">{eyebrow}</span>
        <h1 className="max-w-3xl text-4xl font-bold leading-tight tracking-tight md:text-6xl">{title}</h1>
        {lead && <p className="mt-5 max-w-xl text-lg font-light text-teal-100">{lead}</p>}
      </div>
    </section>
  );
}
