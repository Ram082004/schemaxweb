import { Outlet } from "react-router";
import { Header } from "~/components/Header";
import { Footer } from "~/components/Footer";
import { Toast } from "~/components/DownloadLink";
import { CornerButtons } from "~/components/ThemeToggle";

export default function SiteLayout() {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-teal-950 focus:px-4 focus:py-2 focus:text-white">
        Skip to content
      </a>
      <Header />
      <main id="main">
        <Outlet />
      </main>
      <Footer />
      <Toast />
      <CornerButtons />
    </>
  );
}
