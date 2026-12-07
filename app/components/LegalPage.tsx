import { useEffect, useState } from "react";
import { Link } from "react-router";
import { LEGAL, SITE } from "~/lib/site";
import { Icon } from "./Icon";
import { PageHead } from "./PageHead";

export type LegalSection = { id: string; title: string; body: React.ReactNode };

type Props = {
  path: (typeof LEGAL)[number]["to"];
  title: string;
  updated: string;
  lead: string;
  intro: React.ReactNode;
  /** Short facts shown as tiles above the sections. */
  glance?: { k: string; v: string }[];
  sections: LegalSection[];
  /** Pre-filled WhatsApp text and email subject for the contact card. */
  waText?: string;
  mailSubject?: string;
};

/** Shared layout for the Privacy, Terms, Refund and Delivery pages. */
export function LegalPage({ path, title, updated, lead, intro, glance, sections, waText, mailSubject }: Props) {
  const active = useActiveSection(sections.map((s) => s.id));

  return (
    <>
      <PageHead eyebrow="Legal" title={title} lead={lead} />

      <section className="section !pt-10 min-[761px]:!pt-14">
        <div className="wrap grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-12">
          {/* Contents: a sticky list on desktop, a scrolling chip row on phones */}
          <aside className="min-w-0 lg:sticky lg:top-[calc(var(--hd-h,106px)+20px)] lg:self-start">
            <p className="mb-3 flex items-center gap-2 text-[.8rem] font-semibold uppercase tracking-[.14em] text-brand">
              <span className="h-1.5 w-1.5 rounded-full bg-teal-400" />On this page
            </p>
            <nav aria-label="Sections" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:grid lg:gap-0.5 lg:overflow-visible lg:border-l lg:border-line lg:px-0">
              {sections.map((s, i) => {
                const on = active === s.id;
                return (
                  <a
                    key={s.id}
                    href={`#${s.id}`}
                    aria-current={on ? "true" : undefined}
                    className={`flex flex-none items-center gap-2.5 rounded-full border px-3.5 py-1.5 text-[.9rem] transition lg:-ml-px lg:rounded-none lg:border-0 lg:border-l-2 lg:py-2 lg:pl-4 ${
                      on ? "border-teal-400 bg-brand-soft font-semibold text-ink lg:border-teal-500 lg:bg-transparent" : "border-line text-muted hover:text-ink lg:border-transparent"
                    }`}
                  >
                    <span className={`font-mono text-[.75rem] ${on ? "text-brand" : "opacity-60"}`}>{String(i + 1).padStart(2, "0")}</span>
                    {s.title}
                  </a>
                );
              })}
            </nav>
            <p className="mt-5 hidden items-center gap-2 rounded-2xl border border-line bg-soft px-4 py-3 text-[.85rem] text-muted lg:flex">
              <span className="font-mono text-brand">↻</span>Last updated {updated}
            </p>
          </aside>

          <div className="min-w-0">
            <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-line bg-soft px-3.5 py-1 text-[.85rem] text-muted lg:hidden">
              Last updated {updated}
            </span>

            <div className="prose-legal text-[1.05rem]">{intro}</div>

            {glance && (
              <div className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {glance.map((g) => (
                  <div key={g.k} className="rounded-2xl border border-line bg-soft p-4">
                    <span className="block text-[.75rem] font-semibold uppercase tracking-[.12em] text-brand">{g.k}</span>
                    <b className="mt-1 block leading-snug">{g.v}</b>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-8 grid gap-4">
              {sections.map((s, i) => (
                <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className="rounded-3xl border border-line bg-surface p-6 transition-shadow hover:shadow-lift min-[761px]:p-8">
                  <h2 id={`${s.id}-h`} className="flex items-center gap-3.5 text-[1.35rem] min-[761px]:text-2xl">
                    <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-brand-soft font-mono text-[.9rem] font-semibold text-brand">{String(i + 1).padStart(2, "0")}</span>
                    {s.title}
                  </h2>
                  <div className="prose-legal mt-4">{s.body}</div>
                </section>
              ))}
            </div>

            <ContactCard waText={waText} mailSubject={mailSubject} />
            <Related path={path} />
          </div>
        </div>
      </section>
    </>
  );
}

/** Which section is in view, for the contents list. */
function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (es) => {
        const vis = es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setActive(vis[0].target.id);
      },
      { rootMargin: "-20% 0px -60% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ids.join()]);
  return active;
}

export const waHref = (text?: string) => (text ? `${SITE.whatsapp}?text=${encodeURIComponent(text)}` : SITE.whatsapp);
export const mailHref = (subject?: string) => `mailto:${SITE.email}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`;

/** "Message us on WhatsApp or email …": the email part shows only when SITE.email is set. */
export function ReachUs({ waText, mailSubject, number = false }: { waText?: string; mailSubject?: string; number?: boolean }) {
  return (
    <>
      Message us on{" "}
      <a href={waHref(waText)} target="_blank" rel="noopener">
        WhatsApp{number && ` (${SITE.whatsappLabel})`}
      </a>
      {SITE.email && (
        <>
          {" "}or email <a href={mailHref(mailSubject)} className="break-all">{SITE.email}</a>
        </>
      )}
    </>
  );
}

function ContactCard({ waText, mailSubject }: { waText?: string; mailSubject?: string }) {
  return (
    <div className="relative mt-8 overflow-hidden rounded-3xl bg-teal-950 p-6 text-white min-[761px]:p-8">
      <div aria-hidden="true" className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-teal-400/20 blur-3xl" />
      <div className="relative flex flex-wrap items-center gap-5">
        <div className="min-w-[240px] flex-1">
          <h2 className="text-2xl">Still have a question?</h2>
          <p className="mt-1.5 font-light text-teal-100">We reply fastest on WhatsApp. Keep your order ID ready if it is about a payment.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a href={waHref(waText)} target="_blank" rel="noopener" className="btn btn-primary btn-sm">
            <Icon name="chat" className="h-[18px] w-[18px]" />WhatsApp {SITE.whatsappLabel}
          </a>
          {SITE.email && (
            <a href={mailHref(mailSubject)} className="btn btn-ghost btn-sm">Email us</a>
          )}
          <Link to="/contact/" className="btn btn-ghost btn-sm">Contact page</Link>
        </div>
      </div>
    </div>
  );
}

function Related({ path }: { path: string }) {
  return (
    <div className="mt-10">
      <p className="eyebrow">Other policies</p>
      <div className="grid gap-3 sm:grid-cols-3">
        {LEGAL.filter((l) => l.to !== path).map((l) => (
          <Link key={l.to} to={l.to} className="group rounded-2xl border border-line bg-surface p-5 transition hover:-translate-y-1 hover:border-teal-400 hover:shadow-lift">
            <b className="flex items-center justify-between gap-2">
              {l.label}
              <Icon name="arrow" className="h-4 w-4 text-brand transition group-hover:translate-x-1" />
            </b>
            <span className="mt-1 block text-[.9rem] text-muted">{l.d}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
