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

/**
 * Body blocks of a guide section: plain article markup. The look comes from .post-html in app.css, the same
 * style as the posts written in the admin.
 */
export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i) => {
        if ("p" in b) return <p key={i}><Inline text={b.p} /></p>;
        if ("h3" in b) return <h3 key={i}><Inline text={b.h3} /></h3>;
        if ("note" in b) return <aside key={i} className="note"><p><Inline text={b.note} /></p></aside>;
        if ("ul" in b) return <ul key={i}>{b.ul.map((t, j) => <li key={j}><Inline text={t} /></li>)}</ul>;
        if ("ol" in b) return <ol key={i}>{b.ol.map((t, j) => <li key={j}><Inline text={t} /></li>)}</ol>;
        return (
          <div key={i} className="table-wrap">
            <table>
              <thead>
                <tr>{b.table.head.map((h, j) => <th key={j} scope="col">{h}</th>)}</tr>
              </thead>
              <tbody>
                {b.table.rows.map((r, j) => (
                  <tr key={j}>
                    {r.map((c, k) => (k === 0 ? <th key={k} scope="row"><Inline text={c} /></th> : <td key={k}><Inline text={c} /></td>))}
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
