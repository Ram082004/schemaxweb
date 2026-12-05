import { useEffect, useState } from "react";

export type ThemeChoice = "light" | "dark" | "system";
const KEY = "sx-theme";

/**
 * Runs in <head> before the page paints, so a dark-mode visitor never sees a white flash.
 * Keep it tiny and in sync with apply() below.
 */
export const themeBootScript = `(function(){try{var t=localStorage.getItem("${KEY}");var d=t==="dark"||(t!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d)}catch(e){}})()`;

function apply(choice: ThemeChoice) {
  const dark = choice === "dark" || (choice === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
}

/** Current choice + setter. Saved in localStorage; "system" follows Windows / phone settings. */
export function useTheme() {
  const [choice, setChoice] = useState<ThemeChoice>("system");

  useEffect(() => {
    const saved = localStorage.getItem(KEY);
    if (saved === "light" || saved === "dark") setChoice(saved);
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => (localStorage.getItem(KEY) ? null : apply("system"));
    mq.addEventListener("change", onChange);
    // Keep several toggles on the page (header + footer) in step.
    const onSync = (e: Event) => setChoice((e as CustomEvent<ThemeChoice>).detail);
    window.addEventListener("sx-theme", onSync);
    return () => {
      mq.removeEventListener("change", onChange);
      window.removeEventListener("sx-theme", onSync);
    };
  }, []);

  const set = (next: ThemeChoice) => {
    if (next === "system") localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, next);
    apply(next);
    window.dispatchEvent(new CustomEvent("sx-theme", { detail: next }));
  };

  /** Flip between light and dark based on what is showing now. */
  const toggle = () => set(document.documentElement.classList.contains("dark") ? "light" : "dark");

  return { choice, set, toggle };
}
