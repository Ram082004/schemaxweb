import { useTheme } from "~/lib/theme";
import { Icon } from "./Icon";

/**
 * Floating light / dark button: one circle in the bottom-right corner on every page.
 * Light mode shows the sun, dark mode shows the moon; they swap with a turn and fade.
 * The swap follows the .dark class in CSS, so there is no hydration mismatch.
 */
export function ThemeFab() {
  const { toggle } = useTheme();
  const icon = "absolute inset-0 m-auto h-[22px] w-[22px] transition-all duration-500 ease-[cubic-bezier(.3,.7,.2,1)]";
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Switch between light and dark theme"
      title="Light / dark"
      className="fixed bottom-[calc(16px+env(safe-area-inset-bottom))] right-4 z-40 grid h-12 w-12 place-items-center overflow-hidden rounded-full border border-line bg-surface text-brand shadow-[0_12px_30px_rgb(var(--sx-shadow)/.22)] transition duration-300 hover:-translate-y-0.5 hover:border-teal-400 active:scale-95 sm:bottom-6 sm:right-6 dark:shadow-[0_12px_30px_rgba(0,0,0,.45)]"
    >
      <Icon name="sun" className={`${icon} rotate-0 scale-100 opacity-100 dark:-rotate-90 dark:scale-50 dark:opacity-0`} />
      <Icon name="moon" className={`${icon} rotate-90 scale-50 opacity-0 dark:rotate-0 dark:scale-100 dark:opacity-100`} />
    </button>
  );
}
