import { existsSync } from "node:fs";
import { SITE } from "~/lib/site";

/** Social preview picture of a post: public/blog/og/<slug>.png when it exists, otherwise the site default. */
export const ogImage = (slug: string) => (existsSync(`public/blog/og/${slug}.png`) ? `/blog/og/${slug}.png` : SITE.ogImage);
