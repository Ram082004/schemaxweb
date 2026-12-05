import { Link } from "react-router";
import type { Route } from "./+types/not-found";
import { seo } from "~/lib/site";

// Catch-all route. Pre-rendered at /404/ and used by .htaccess as ErrorDocument 404.
export const meta: Route.MetaFunction = () => seo({ title: "Page not found", path: "/404", noindex: true });

export default function NotFound() {
  return (
    <section className="py-28 text-center">
      <div className="wrap max-w-xl">
        <p className="font-mono text-brand">404</p>
        <h1 className="mt-3 text-4xl font-bold">Page not found.</h1>
        <p className="mt-3 text-muted">The page you asked for does not exist or has moved.</p>
        <Link to="/" className="btn btn-dark mt-8">Back to home</Link>
      </div>
    </section>
  );
}
