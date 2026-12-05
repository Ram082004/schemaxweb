/** Centered eyebrow + heading + lead used by every section. */
export function SectionHead({ eyebrow, title, lead, dark = false, as: H = "h2" }: { eyebrow: string; title: React.ReactNode; lead?: string; dark?: boolean; as?: "h1" | "h2" }) {
  return (
    <div className="section-head">
      <span className={`eyebrow ${dark ? "!text-teal-300" : ""}`}>{eyebrow}</span>
      <H className="h2 mb-2.5">{title}</H>
      {lead && <p className={`lead ${dark ? "font-light !text-teal-100" : ""}`}>{lead}</p>}
    </div>
  );
}
