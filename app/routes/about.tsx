import type { Route } from "./+types/about";
import { PageHead } from "~/components/PageHead";
import { AboutCards } from "~/components/sections/AboutCards";
import { Process } from "~/components/sections/Blocks";
import { Account } from "~/components/sections/Account";
import { seo } from "~/lib/site";

export const meta: Route.MetaFunction = () =>
  seo({
    title: "About us",
    description: "Schemax Schematics builds a Windows app that puts schematics and boardviews side by side for mobile repair technicians.",
    path: "/about",
  });

export default function About() {
  return (
    <>
      <PageHead eyebrow="About Schemax Schematics" title="Four things you should know about us." lead="Who we are, why we built it, and how we help technicians fix more phones with less guessing." joined />
      <AboutCards head={false} />
      <Process slide />
      <Account />
    </>
  );
}
