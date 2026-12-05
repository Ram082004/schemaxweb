import { Link, NavLink } from "react-router";
import type { Route } from "./+types/blog-design";
import { DESIGNS } from "~/components/blog/designs";
import { seo } from "~/lib/site";
import NotFound from "./not-found";

export const meta: Route.MetaFunction = ({ params }) => {
  const d = DESIGNS.find((x) => String(x.id) === params.id);
  return seo({ title: d ? `Blog design ${d.id}: ${d.name}` : "Blog design", path: `/blog/designs/${params.id}`, noindex: true });
};

export default function BlogDesign({ params }: Route.ComponentProps) {
  const i = DESIGNS.findIndex((x) => String(x.id) === params.id);
  if (i < 0) return <NotFound />;
  const d = DESIGNS[i];
  const prev = DESIGNS[(i + DESIGNS.length - 1) % DESIGNS.length];
  const next = DESIGNS[(i + 1) % DESIGNS.length];
  const Design = d.C;

  return (
    <>
      {/* Preview switcher (not part of the final blog) */}
      <div className="sticky top-[var(--hd-h,106px)] z-40 border-b border-line bg-surface/95 backdrop-blur">
        <div className="wrap flex items-center gap-3 py-2.5">
          <Link to="/blog/designs" className="hidden font-mono text-xs text-brand hover:underline sm:block">ALL DESIGNS</Link>
          <nav aria-label="Designs" className="no-scrollbar flex flex-1 gap-1 overflow-x-auto">
            {DESIGNS.map((x) => (
              <NavLink
                key={x.id}
                to={`/blog/designs/${x.id}`}
                className={({ isActive }) => `flex-none whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium ${isActive ? "bg-teal-950 text-white dark:bg-teal-700" : "text-muted hover:bg-soft hover:text-ink"}`}
              >
                <span className="mr-1 font-mono text-xs opacity-70">{String(x.id).padStart(2, "0")}</span>
                {x.name}
              </NavLink>
            ))}
          </nav>
        </div>
      </div>

      <header className="wrap flex flex-wrap items-end justify-between gap-4 pb-2 pt-12">
        <div>
          <p className="font-mono text-xs tracking-widest text-brand">DESIGN {String(d.id).padStart(2, "0")} / {DESIGNS.length}</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight md:text-5xl">Schemax Blog</h1>
          <p className="mt-2 max-w-xl text-muted"><b className="text-ink">{d.name}:</b> {d.desc}</p>
        </div>
        <div className="flex gap-2">
          <Link to={`/blog/designs/${prev.id}`} className="btn btn-line py-2.5">← {String(prev.id).padStart(2, "0")}</Link>
          <Link to={`/blog/designs/${next.id}`} className="btn btn-dark py-2.5">{String(next.id).padStart(2, "0")} →</Link>
        </div>
      </header>

      <Design />

      <p className="wrap py-8 text-center text-sm text-muted">Sample posts and illustrated covers for the preview. Your real posts and images replace them.</p>
    </>
  );
}
