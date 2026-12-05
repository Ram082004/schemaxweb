import { useEffect, useState } from "react";
import { SITE } from "~/lib/site";

const MSG = "The download link is coming soon. Message us on WhatsApp for the installer.";

/** Download button. Uses SITE.download; until that is set it shows a short note instead. */
export function DownloadLink({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return (
    <a
      href={SITE.download || "/#download"}
      className={className}
      onClick={(e) => {
        if (SITE.download) return;
        e.preventDefault();
        window.dispatchEvent(new CustomEvent("sx-toast", { detail: MSG }));
      }}
    >
      {children}
    </a>
  );
}

/** One toast for the whole site (mounted in the layout). */
export function Toast() {
  const [msg, setMsg] = useState("");
  const [show, setShow] = useState(false);
  useEffect(() => {
    let t: number;
    const on = (e: Event) => {
      setMsg((e as CustomEvent<string>).detail);
      setShow(true);
      clearTimeout(t);
      t = window.setTimeout(() => setShow(false), 3200);
    };
    window.addEventListener("sx-toast", on);
    return () => window.removeEventListener("sx-toast", on);
  }, []);
  return (
    <div
      role="status"
      className={`pointer-events-none fixed bottom-[30px] left-1/2 z-[70] max-w-[calc(100vw-32px)] -translate-x-1/2 rounded-[14px] border border-line bg-surface px-[18px] py-3 text-center text-[.95rem] text-ink shadow-[0_20px_50px_rgb(var(--sx-shadow)/.25)] transition duration-300 ${show ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"}`}
    >
      {msg}
    </div>
  );
}
