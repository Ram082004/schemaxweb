import { Link } from "react-router";
import { LEGAL, SITE } from "~/lib/site";
import { Icon } from "./Icon";
import { Logo } from "./Logo";

const COLS: { h: string; links: { to: string; label: string }[] }[] = [
  { h: "Product", links: [{ to: "/#features", label: "Features" }, { to: "/pricing/", label: "Pricing" }, { to: "/download/", label: "Download" }, { to: "/blog/", label: "Blog" }] },
  { h: "Company", links: [{ to: "/about/", label: "About us" }, { to: "/faq/", label: "FAQ" }, { to: "/contact/", label: "Contact" }] },
  { h: "Legal", links: LEGAL.map((l) => ({ to: l.to, label: l.label.replace(" and Cancellation", "").replace("Shipping and ", "") })) },
];

const SOCIAL = [
  { href: SITE.youtube, label: "YouTube", icon: "yt" as const },
  { href: SITE.whatsapp, label: "WhatsApp", icon: "wa" as const },
];

const link = "inline-flex min-h-11 min-[761px]:min-h-9 items-center text-[.95rem] text-teal-100/75 transition hover:text-white";

// The footer is always dark, in both themes.
export function Footer() {
  return (
    <footer className="mt-4 rounded-t-[28px] bg-[#031f1e] text-teal-100 min-[761px]:mt-6 min-[761px]:rounded-t-[56px]">
      <div className="wrap">
        <div className="grid gap-10 py-12 min-[761px]:py-14 lg:grid-cols-[1.5fr_2fr] lg:gap-16">
          <div className="max-w-[380px]">
            <Logo dark />
            <p className="mt-4 text-[.98rem] font-light leading-relaxed text-teal-100/75">
              Schematics and boardviews for mobile repair technicians, side by side in one Windows app.
            </p>
            <div className="mt-6 flex gap-2.5">
              {SOCIAL.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener"
                  aria-label={`Schemax Schematics on ${s.label}`}
                  className={`grid h-11 w-11 place-items-center rounded-xl border border-teal-300/15 bg-white/[.04] transition hover:-translate-y-0.5 ${
                    s.icon === "wa" ? "text-wa hover:border-wa hover:bg-wa hover:text-white" : "text-teal-100 hover:border-teal-400 hover:bg-teal-400 hover:text-teal-950"
                  }`}
                >
                  <Icon name={s.icon} className="h-[18px] w-[18px]" />
                </a>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3">
            {COLS.map((c) => (
              <nav key={c.h} aria-label={c.h}>
                <h2 className="mb-3 text-[.75rem] font-semibold uppercase tracking-[.14em] text-white">{c.h}</h2>
                <ul className="grid gap-0.5">
                  {c.links.map((l) => (
                    <li key={l.to}>
                      <Link prefetch="intent" to={l.to} className={link}>{l.label}</Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-teal-300/10 pb-[calc(22px+env(safe-area-inset-bottom))] pt-5 text-[.88rem] text-teal-100/60 sm:flex-row sm:items-center sm:justify-between sm:pr-[80px]">
          {/* right padding keeps the corner buttons (light / dark, WhatsApp) off the WhatsApp link */}
          <span>© {new Date().getFullYear()} {SITE.name}. All rights reserved.</span>
          <a href={SITE.whatsapp} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2 transition hover:text-white">
            <Icon name="wa" className="h-4 w-4 text-wa" />Support on WhatsApp {SITE.whatsappLabel}
          </a>
        </div>
      </div>
    </footer>
  );
}
