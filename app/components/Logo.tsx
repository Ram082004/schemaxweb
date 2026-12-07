import { Link } from "react-router";
import { asset } from "~/lib/site";

/** `dark` = on an always-dark background (menu overlay, footer). Otherwise follows the theme. */
export function Logo({ dark = false, onClick }: { dark?: boolean; onClick?: () => void }) {
  const img = "h-9 w-9 flex-none";
  return (
    <Link to="/" onClick={onClick} className={`flex min-h-11 items-center gap-2.5 whitespace-nowrap text-[1.1rem] font-bold tracking-[-0.02em] min-[400px]:text-[1.2rem] sm:text-[1.35rem] ${dark ? "text-white" : "text-ink"}`} aria-label="Schemax Schematics home">
      {dark ? (
        <img src={asset("/images/logo-light-sm.webp")} alt="" width={36} height={36} className={img} />
      ) : (
        <>
          {/* Navy rings on light pages, mint rings in dark mode. loading="lazy": the browser fetches only the one
              that is shown (a hidden lazy picture is never loaded), not both. */}
          <img src={asset("/images/logo-sm.webp")} alt="" width={36} height={36} loading="lazy" className={`${img} dark:hidden`} />
          <img src={asset("/images/logo-light-sm.webp")} alt="" width={36} height={36} loading="lazy" className={`${img} hidden dark:block`} />
        </>
      )}
      <span>
        Schemax <span className={`max-[359px]:hidden ${dark ? "text-teal-300" : "text-brand"}`}>Schematics</span>
      </span>
    </Link>
  );
}
