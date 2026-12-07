import type { Route } from "./+types/home";
import { SITE, seo } from "~/lib/site";
import { Hero } from "~/components/sections/Hero";
import { AboutCards } from "~/components/sections/AboutCards";
import { Features } from "~/components/sections/Features";
import { Devices } from "~/components/sections/Devices";
import { Process } from "~/components/sections/Blocks";
import { Pricing } from "~/components/sections/Pricing";
import { Download } from "~/components/sections/Download";
import { FaqList } from "~/components/sections/FaqList";
import { SectionHead } from "~/components/sections/SectionHead";
import { Account } from "~/components/sections/Account";

export const meta: Route.MetaFunction = () =>
  seo({
    title: "Schemax Schematics: Schematics & BoardView for Mobile Repair",
    description:
      "One Windows app for schematics and BoardView: part search, PCB layers and diode readings for phones, laptops, drones and GPUs. Plans from ₹99.",
    path: "/",
    jsonLd: { "@context": "https://schema.org", "@type": "WebSite", name: SITE.name, url: `${SITE.url}/`, inLanguage: "en-IN", publisher: { "@id": `${SITE.url}/#org` } },
  });

// Same order as New folder/sample.html.
export default function Home() {
  return (
    <>
      <Hero />
      <AboutCards />
      <Devices />
      <Features />
      <Process />
      <Pricing />
      <Download />
      <Account />
      <section id="faq" className="section">
        <div className="wrap">
          <SectionHead eyebrow="FAQ" title="Common questions" />
          <FaqList />
        </div>
      </section>
    </>
  );
}
