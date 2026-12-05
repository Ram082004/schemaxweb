import { Link } from "react-router";
import type { Route } from "./+types/blog-designs";
import { PageHead } from "~/components/PageHead";
import { DESIGNS } from "~/components/blog/designs";
import { seo } from "~/lib/site";

export const meta: Route.MetaFunction = () =>
  seo({ title: "Blog designs", description: "Ten blog layout previews.", path: "/blog/designs", noindex: true });

export default function BlogDesigns() {
  return (
    <>
      <PageHead eyebrow="Preview · not public" title={`${DESIGNS.length} blog designs.`} lead="Open each one, then tell us which design the blog should use." />
      <section className="py-14">
        <div className="wrap grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {DESIGNS.map((d) => (
            <Link key={d.id} to={`/blog/designs/${d.id}`} className="card group flex flex-col gap-3 transition hover:-translate-y-1 hover:border-teal-400 hover:shadow-xl hover:shadow-teal-950/5">
              <span className="font-mono text-4xl font-bold text-teal-200 group-hover:text-teal-500 dark:text-teal-800">{String(d.id).padStart(2, "0")}</span>
              <h2 className="text-xl font-bold">{d.name}</h2>
              <p className="flex-1 text-muted">{d.desc}</p>
              <span className="font-semibold text-brand">Open preview →</span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
