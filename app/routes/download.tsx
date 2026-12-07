import type { Route } from "./+types/download";
import { PageHead } from "~/components/PageHead";
import { Account } from "~/components/sections/Account";
import { Download as DesktopApp } from "~/components/sections/Download";
import { seo, softwareJsonLd } from "~/lib/site";

export const meta: Route.MetaFunction = () =>
  seo({
    title: "Download Schemax for Windows",
    description: "Download Schemax for Windows 10 and 11 (64-bit): schematics and boardviews from one cloud library, side by side in one app. Plans from ₹99 a month.",
    path: "/download/",
    jsonLd: softwareJsonLd,
  });

/** Download page: the page title, then the same "Schemax Desktop App." monitor as on the home page, then the account steps. */
export default function Download() {
  return (
    <>
      <PageHead eyebrow="Download" title="Schemax for Windows." lead="One installer for Windows 10 and 11. Install it, create your account inside the app, then pick Starter or Pro." />
      <DesktopApp />
      <Account />
    </>
  );
}
