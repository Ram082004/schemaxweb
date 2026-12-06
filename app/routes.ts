import { type RouteConfig, index, layout, route } from "@react-router/dev/routes";

export default [
  layout("routes/_layout.tsx", [
    index("routes/home.tsx"),
    route("about", "routes/about.tsx"),
    route("pricing", "routes/pricing.tsx"),
    route("blog", "routes/blog.tsx"),
    // English guides at /blog/<slug>/, Hindi at /hi/blog/<slug>/
    route(":lang?/blog/:slug", "routes/blog-post.tsx"),
    route("download", "routes/download.tsx"),
    route("faq", "routes/faq.tsx"),
    route("contact", "routes/contact.tsx"),
    route("privacy-policy", "routes/privacy-policy.tsx"),
    route("terms", "routes/terms.tsx"),
    route("refund-policy", "routes/refund-policy.tsx"),
    route("delivery-policy", "routes/delivery-policy.tsx"),
    route("*", "routes/not-found.tsx"),
  ]),
] satisfies RouteConfig;
