import type { Config } from "@react-router/dev/config";

// Static pre-render for Hostinger single hosting (no Node.js on the server).
// Every path below becomes /path/index.html in build/client/.
export default {
  ssr: false,
  async prerender() {
    return [
      "/",
      "/about",
      "/pricing",
      "/blog",
      "/faq",
      "/contact",
      "/privacy-policy",
      "/terms",
      "/refund-policy",
      "/delivery-policy",
      "/404",
      // Blog design previews (remove after a design is chosen)
      "/blog/designs",
      ...Array.from({ length: 11 }, (_, i) => `/blog/designs/${i + 1}`),
      // Task 2 adds blog posts here, e.g. ...posts.map(p => `/blog/post/${p.slug}`)
    ];
  },
} satisfies Config;
