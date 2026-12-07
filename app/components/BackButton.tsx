import { Link, useNavigate } from "react-router";
import { Icon } from "./Icon";

/**
 * Capsule "Back" button at the top of inner pages (same look as the blog post's "← Blog").
 * Goes back to the previous page of this site; if the visitor came straight to this page (from Google,
 * WhatsApp or a typed address) there is no such page, and it goes to `fallback` (home) instead.
 */
export function BackButton({ fallback = "/", className = "" }: { fallback?: string; className?: string }) {
  const navigate = useNavigate();
  return (
    <Link
      to={fallback}
      onClick={(e) => {
        // React Router numbers its own history entries (idx). 0 or none = the visitor came straight here:
        // going back would leave the site (or do nothing in a new tab), so the link goes home instead.
        const idx = (window.history.state as { idx?: number } | null)?.idx;
        if (!(typeof idx === "number" && idx > 0)) return;
        e.preventDefault();
        void navigate(-1);
      }}
      className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border border-teal-300/35 bg-white/[.08] py-1 pl-2.5 pr-4 text-[.9rem] font-semibold text-teal-50 transition hover:border-teal-300/70 hover:bg-white/[.14] ${className}`}
    >
      <Icon name="left" className="h-4 w-4 text-teal-300" />
      Back
    </Link>
  );
}
