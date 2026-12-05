import type { Route } from "./+types/contact";
import { PageHead } from "~/components/PageHead";
import { Account } from "~/components/sections/Account";
import { Icon } from "~/components/Icon";
import { SITE, seo } from "~/lib/site";

export const meta: Route.MetaFunction = () =>
  seo({
    title: "Contact",
    description: "Contact Schemax Schematics on WhatsApp for plans, activation keys and HWID resets. Accounts are created and used inside the desktop app.",
    path: "/contact",
  });

const CHANNELS = [
  { href: SITE.whatsapp, icon: "chat" as const, k: "WhatsApp", v: SITE.whatsappLabel, d: "Plans, activation keys, HWID resets" },
  { href: SITE.youtube, icon: "yt" as const, k: "YouTube", v: "@SchemaxSchematics", d: "Repair tutorials" },
];

export default function Contact() {
  return (
    <>
      <PageHead eyebrow="Contact" title="Talk to us on WhatsApp." lead="Plans, activation keys, HWID resets or a missing board file: send the phone model and what you need." />
      <section className="section !pb-0">
        <div className="wrap grid gap-4 md:grid-cols-2">
          {CHANNELS.map((c) => (
            <a key={c.k} href={c.href} target="_blank" rel="noopener" className="card group flex items-start gap-4 !p-6 transition hover:-translate-y-1 hover:border-teal-400 hover:shadow-lift">
              <span className="grid h-12 w-12 flex-none place-items-center rounded-2xl bg-brand-soft text-brand transition group-hover:bg-teal-950 group-hover:text-teal-300"><Icon name={c.icon} /></span>
              <span>
                <span className="eyebrow !mb-1">{c.k}</span>
                <b className="block text-xl">{c.v}</b>
                <span className="text-sm text-muted">{c.d}</span>
              </span>
            </a>
          ))}
        </div>
      </section>
      <Account />
    </>
  );
}
