import type { Post } from "~/lib/posts";
import { TYPE_STYLE } from "~/lib/posts";

export function TypeBadge({ type, className = "" }: { type: Post["type"]; className?: string }) {
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${TYPE_STYLE[type]} ${className}`}>{type}</span>;
}

export function BrandLabel({ brand, className = "" }: { brand: string; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-brand ${className}`}>
      <i className="h-1.5 w-1.5 rounded-full bg-current" />
      {brand}
    </span>
  );
}

/** Monogram used where a real brand logo would go. */
export function BrandMark({ brand, className = "" }: { brand: string; className?: string }) {
  return (
    <span className={`grid place-items-center rounded-2xl bg-teal-950 font-bold text-teal-300 dark:bg-teal-800 ${className}`} aria-hidden="true">
      {brand.slice(0, 2)}
    </span>
  );
}
