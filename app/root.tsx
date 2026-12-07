import { useLayoutEffect, useRef } from "react";
import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration, useLocation, useNavigationType } from "react-router";

import type { Route } from "./+types/root";
import { SITE, asset } from "./lib/site";
import { themeBootScript } from "./lib/theme";
import "./app.css";
import outfitLatin from "./fonts/outfit-latin.woff2?url";

export const links: Route.LinksFunction = () => [
  // The main font starts downloading with the page, so text switches to it sooner.
  { rel: "preload", href: outfitLatin, as: "font", type: "font/woff2", crossOrigin: "anonymous" },
  // Tab icon and home-screen icon: the light logo on a dark teal tile (readable on light and dark tab bars).
  { rel: "icon", href: asset("/favicon.png"), type: "image/png" },
  { rel: "apple-touch-icon", href: asset("/apple-touch-icon.png") },
  { rel: "alternate", type: "application/rss+xml", title: "Schemax Schematics Blog", href: asset("/blog/rss.xml") },
];

const orgJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE.url}/#org`,
  name: SITE.name,
  url: SITE.url,
  logo: SITE.url + SITE.logo,
  sameAs: [SITE.youtube],
  contactPoint: { "@type": "ContactPoint", telephone: "+91-77086-84274", contactType: "customer support" },
};

/**
 * The page uses smooth scrolling for in-page links (#features, #download).
 * When the PAGE changes, the jump to the top must be instant, or the new page is first shown at the
 * old scroll position and then visibly glides up. This runs just before <ScrollRestoration /> scrolls.
 */
function InstantPageScroll() {
  const { pathname, hash } = useLocation();
  const nav = useNavigationType();
  const first = useRef(true);
  useLayoutEffect(() => {
    if (first.current) { first.current = false; return; }
    const html = document.documentElement;
    html.style.scrollBehavior = "auto";
    void getComputedStyle(html).scrollBehavior; // apply it now, before React Router scrolls (back/forward)
    // New page from a link: be at the top before the first paint, instantly.
    if (nav === "PUSH" && !hash) window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    // A glide that was still running when the link was clicked can carry on into the new page: check once more.
    const again = requestAnimationFrame(() => {
      if (nav === "PUSH" && !hash && window.scrollY > 0) window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    });
    const t = window.setTimeout(() => { html.style.scrollBehavior = ""; }, 600);
    return () => { cancelAnimationFrame(again); window.clearTimeout(t); html.style.scrollBehavior = ""; };
  }, [pathname]);
  return null;
}

export function Layout({ children }: { children: React.ReactNode }) {
  // Hindi guides live under /hi/.
  const lang = useLocation().pathname.startsWith("/hi/") ? "hi" : "en";
  return (
    <html lang={lang} suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        {/* Sets light/dark before the first paint (see app/lib/theme.ts) */}
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content="#042f2e" />
        {/* GitHub Pages preview only (VITE_NOINDEX=1): keep the copy out of Google; the real domain is indexed. */}
        {import.meta.env.VITE_NOINDEX === "1" && <meta name="robots" content="noindex, nofollow" />}
        <Meta />
        <Links />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
      </head>
      <body>
        {children}
        <InstantPageScroll />
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Something went wrong";
  let details = "An unexpected error occurred.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "Page not found" : "Error";
    details = error.status === 404 ? "The page you asked for does not exist." : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className="wrap py-24">
      {/* React puts these in <head>: an error page (e.g. a blog address with no post) is never indexed. */}
      <title>{`${message} | Schemax`}</title>
      <meta name="robots" content="noindex" />
      <h1 className="text-4xl font-bold">{message}</h1>
      <p className="mt-3 text-muted">{details}</p>
      <a href={asset("/")} className="btn btn-dark mt-8">Back to home</a>
      {stack && (
        <pre className="mt-8 overflow-x-auto rounded-xl bg-teal-950 p-4 text-sm text-teal-100">
          <code>{stack}</code>
        </pre>
      )}
    </main>
  );
}
