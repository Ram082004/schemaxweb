import { Fragment } from "react";
import { Link } from "react-router";
import type { Block } from "~/content/types";

const TOKEN = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g;
const linkCls = "font-medium text-brand underline decoration-teal-400/50 underline-offset-[3px] transition hover:decoration-teal-400";

/** Inline text: **bold** and [label](url). Site paths use <Link>; other sites open in a new tab. */
export function Inline({ text }: { text: string }) {
  return (
    <>
      {text.split(TOKEN).map((part, i) => {
        if (part.startsWith("**") && part.endsWith("**")) return <strong key={i} className="font-semibold text-ink">{part.slice(2, -2)}</strong>;
        const m = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
        if (m) {
          const [, label, href] = m;
          return href.startsWith("/") ? (
            <Link key={i} to={href} prefetch="intent" className={linkCls}>{label}</Link>
          ) : (
            <a key={i} href={href} target="_blank" rel="noopener" className={linkCls}>{label}</a>
          );
        }
        return <Fragment key={i}>{part}</Fragment>;
      })}
    </>
  );
}

/** Body blocks of a guide section. */
export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i) => {
        if ("p" in b) return <p key={i}><Inline text={b.p} /></p>;
        if ("h3" in b) return <h3 key={i} className="!mt-6 text-lg font-semibold tracking-tight text-ink"><Inline text={b.h3} /></h3>;
        if ("note" in b)
          return (
            <p key={i} className="rounded-2xl border border-teal-400/40 bg-brand-soft/60 px-5 py-4 text-ink">
              <Inline text={b.note} />
            </p>
          );
        if ("ul" in b)
          return (
            <ul key={i} className="grid gap-2">
              {b.ul.map((t, j) => (
                <li key={j} className="relative pl-6 before:absolute before:left-1 before:top-[.66em] before:h-2 before:w-2 before:rounded-full before:bg-teal-400"><Inline text={t} /></li>
              ))}
            </ul>
          );
        if ("ol" in b)
          return (
            <ol key={i} className="grid gap-2.5">
              {b.ol.map((t, j) => (
                <li key={j} className="relative pl-10">
                  <span className="absolute left-0 top-0.5 grid h-7 w-7 place-items-center rounded-full bg-brand-soft text-[.8rem] font-semibold text-brand">{j + 1}</span>
                  <Inline text={t} />
                </li>
              ))}
            </ol>
          );
        return (
          <div key={i} className="overflow-x-auto rounded-2xl border border-line">
            <table className="w-full min-w-[560px] border-collapse text-left text-[.95rem]">
              <thead className="bg-soft text-ink">
                <tr>{b.table.head.map((h, j) => <th key={j} scope="col" className="border-b border-line px-4 py-3 font-semibold">{h}</th>)}</tr>
              </thead>
              <tbody>
                {b.table.rows.map((r, j) => (
                  <tr key={j} className="border-b border-line last:border-0">
                    {r.map((c, k) => (k === 0 ? <th key={k} scope="row" className="px-4 py-3 font-semibold text-ink"><Inline text={c} /></th> : <td key={k} className="px-4 py-3"><Inline text={c} /></td>))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      })}
    </>
  );
}
