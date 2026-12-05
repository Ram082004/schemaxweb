import type { Route } from "./+types/faq";
import { PageHead } from "~/components/PageHead";
import { FaqList } from "~/components/sections/FaqList";
import { Account } from "~/components/sections/Account";
import { faqJsonLd } from "~/lib/faq";
import { SITE, seo } from "~/lib/site";

export const meta: Route.MetaFunction = () =>
  seo({
    title: "FAQ",
    description: "Answers about Schemax Schematics: finding a net on the board, plans and prices, moving your licence, and Windows 11 setup.",
    path: "/faq",
  });

export default function Faq() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <PageHead eyebrow="FAQ" title="Common questions" lead="Quick answers about the app, plans and setup." />
      <section className="section">
        <div className="wrap">
          <FaqList />
          <p className="mx-auto mt-6 max-w-[800px] text-center text-muted">
            Still stuck?{" "}
            <a href={SITE.whatsapp} target="_blank" rel="noopener" className="font-semibold text-brand underline decoration-teal-400/50 underline-offset-[3px]">
              Message us on WhatsApp {SITE.whatsappLabel}
            </a>
          </p>
        </div>
      </section>
      <Account />
    </>
  );
}
