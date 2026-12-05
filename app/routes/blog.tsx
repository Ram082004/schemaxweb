import type { Route } from "./+types/blog";
import { PageHead } from "~/components/PageHead";
import { SITE, seo } from "~/lib/site";

export const meta: Route.MetaFunction = () =>
  seo({
    title: "Blog",
    description: "Repair guides, tutorials and app updates from Schemax Schematics.",
    path: "/blog",
  });

// Placeholder. The blog UI (listing, brand categories, post pages) is task 2.
export default function Blog() {
  return (
    <>
      <PageHead eyebrow="Schemax Blog" title="Repair notes from the bench." lead="Guides for schematics and boardview, diode readings and app updates." />
      <section className="py-20">
        <div className="wrap max-w-2xl text-center">
          <p className="text-lg text-muted">Posts are coming soon. Meanwhile, watch the tutorials on YouTube.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <a href={SITE.youtube} target="_blank" rel="noopener" className="btn btn-dark">YouTube channel →</a>
            <a href="/blog/designs" className="btn btn-line">Preview the blog designs</a>
          </div>
        </div>
      </section>
    </>
  );
}
