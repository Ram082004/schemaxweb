import { useEffect, useState } from "react";
import { useTheme } from "~/lib/theme";
import { SITE } from "~/lib/site";
import { Icon } from "./Icon";

/** Shared size of the two corner circles (44px on phones: the smallest comfortable tap). */
const ROUND =
  "pointer-events-auto grid h-11 w-11 place-items-center rounded-full transition duration-300 hover:-translate-y-0.5 active:scale-95 sm:h-12 sm:w-12";

/**
 * Bottom-right corner on every page: the light / dark switch, with WhatsApp under it.
 * The holder lets clicks pass between the circles (pointer-events-none).
 */
export function CornerButtons() {
  return (
    <div className="pointer-events-none fixed bottom-[calc(16px+env(safe-area-inset-bottom))] right-4 z-40 flex flex-col items-center gap-3 sm:bottom-6 sm:right-6">
      <ThemeFab />
      <WhatsAppFab />
    </div>
  );
}

/**
 * Light / dark button. Light mode shows the sun, dark mode shows the moon; they swap with a turn and fade.
 * The swap follows the .dark class in CSS, so there is no hydration mismatch.
 */
function ThemeFab() {
  const { toggle } = useTheme();
  const icon = "absolute inset-0 m-auto h-[22px] w-[22px] transition-all duration-500 ease-[cubic-bezier(.3,.7,.2,1)]";
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Switch between light and dark theme"
      title="Light / dark"
      className={`${ROUND} relative overflow-hidden border border-line bg-surface text-brand shadow-[0_12px_30px_rgb(var(--sx-shadow)/.22)] hover:border-teal-400 dark:shadow-[0_12px_30px_rgba(0,0,0,.45)]`}
    >
      <Icon name="sun" className={`${icon} rotate-0 scale-100 opacity-100 dark:-rotate-90 dark:scale-50 dark:opacity-0`} />
      <Icon name="moon" className={`${icon} rotate-90 scale-50 opacity-0 dark:rotate-0 dark:scale-100 dark:opacity-100`} />
    </button>
  );
}

const HELLO = "sx-wa-hello"; // set once the "Chat with us" note has been shown in this tab

/**
 * WhatsApp chat with Schemax: WhatsApp-green circle with the WhatsApp mark.
 * Motion (CSS .wa-* in app.css, all off for "reduce motion"):
 *   pops in after the page loads · two soft rings ripple out every few seconds ·
 *   the mark waves on hover / keyboard focus · once per visit a "Chat with us" note slides out (tablet and up).
 */
function WhatsAppFab() {
  const [hello, setHello] = useState(false);
  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(HELLO) === "1";
      sessionStorage.setItem(HELLO, "1");
    } catch {
      /* no storage: show it, it is short */
    }
    if (seen) return;
    const show = setTimeout(() => setHello(true), 2600);
    const hide = setTimeout(() => setHello(false), 8000);
    return () => {
      clearTimeout(show);
      clearTimeout(hide);
    };
  }, []);

  return (
    <a
      href={SITE.whatsapp}
      target="_blank"
      rel="noopener"
      aria-label={`Chat with Schemax on WhatsApp, ${SITE.whatsappLabel} (opens WhatsApp)`}
      className={`${ROUND} wa-fab group relative bg-[linear-gradient(150deg,#3ee67f,#1DAA61_48%,#128C7E)] text-white shadow-[0_14px_32px_-6px_rgba(18,140,126,.6)] ring-1 ring-white/25 hover:shadow-[0_18px_40px_-6px_rgba(18,140,126,.75)] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#1DAA61]`}
    >
      {/* Note beside the button: on hover / focus, and once per visit by itself. */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute right-[calc(100%+14px)] top-1/2 hidden -translate-y-1/2 flex-col whitespace-nowrap rounded-2xl border border-line bg-surface py-2 pl-3.5 pr-4 text-left leading-tight shadow-[0_14px_34px_rgb(var(--sx-shadow)/.22)] transition duration-300 ease-[cubic-bezier(.3,.7,.2,1)] sm:flex group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 dark:shadow-[0_14px_34px_rgba(0,0,0,.45)] ${hello ? "translate-x-0 opacity-100" : "translate-x-3 opacity-0"}`}
      >
        <b className="text-[.9rem] font-semibold text-ink">Chat with us</b>
        <span className="mt-0.5 text-[.78rem] text-muted">WhatsApp {SITE.whatsappLabel}</span>
        <i className="absolute -right-[6px] top-1/2 h-3 w-3 -translate-y-1/2 rotate-45 border-r border-t border-line bg-surface" />
      </span>
      <svg viewBox="0 0 24 24" aria-hidden="true" className={`wa-glyph h-6 w-6 drop-shadow-[0_1px_1px_rgba(0,0,0,.15)] sm:h-[26px] sm:w-[26px] ${hello ? "wa-wave" : ""}`}>
        <path
          fill="currentColor"
          d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.47-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.18-1.42-.08-.12-.28-.2-.57-.35zm-5.42 7.4h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88zm8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.69 1.45h.01c6.55 0 11.89-5.34 11.89-11.89a11.82 11.82 0 0 0-3.48-8.41z"
        />
      </svg>
    </a>
  );
}
