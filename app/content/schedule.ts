// Shared by the app and react-router.config.ts (plain TypeScript, no Vite features).

/** Today's date in India, as YYYY-MM-DD. */
export const todayIST = (now = new Date()) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);

/** A post goes live on its publish date: a build only includes posts whose date has come. */
export const isLive = (date: string) => date <= todayIST();

/** Page path of a post. English: /blog/<slug>/, Hindi: /hi/blog/<slug>/ */
export const postPath = (p: { slug: string; lang: string }) => `${p.lang === "hi" ? "/hi" : ""}/blog/${p.slug}/`;
