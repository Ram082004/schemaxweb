import type { Route } from "./+types/pricing";
import { PageHead } from "~/components/PageHead";
import { Pricing as PricingRow } from "~/components/sections/Pricing";
import { Download } from "~/components/sections/Download";
import { Account } from "~/components/sections/Account";
import { FaqList } from "~/components/sections/FaqList";
import { SectionHead } from "~/components/sections/SectionHead";
import { seo, softwareJsonLd } from "~/lib/site";

export const meta: Route.MetaFunction = () =>
  seo({
    title: "Pricing",
    description: "Two Schemax Schematics plans with the same features: Starter ₹99 for 1 month and Pro ₹999 for 1 year. Pay inside the app with UPI or card.",
    path: "/pricing",
    jsonLd: softwareJsonLd,
  });

export default function Pricing() {
  return (
    <>
      <PageHead eyebrow="Plans" title="Two plans. Pick yours." lead="Same features in both plans. Starter is ₹99 for 1 month, Pro is ₹999 for 1 year. Download the app, then pay inside it with UPI or card." />
      <PricingRow head={false} />
      <Download />
      <Account />
      <section className="section !pt-0">
        <div className="wrap">
          <SectionHead eyebrow="FAQ" title="Common questions" />
          <FaqList />
        </div>
      </section>
    </>
  );
}
