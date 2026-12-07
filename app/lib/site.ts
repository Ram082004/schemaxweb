// One place for brand details, contacts and SEO defaults.
export const SITE = {
  name: "Schemax Schematics",
  url: "https://schemaxsolutions.com", // change if the live domain differs
  description:
    "Schematics and boardviews for mobile repair technicians, in one Windows app with linked schematic and board viewers.",
  whatsapp: "https://wa.me/917708684274",
  whatsappLabel: "+91 77086 84274",
  youtube: "https://www.youtube.com/@SchemaxSchematics",
  ogImage: "/images/og-default.png",
  /** Support email and business address. Leave empty until they exist: the legal pages hide empty rows. */
  email: "",
  address: "",
  /** Installer link. Leave empty until it is ready: buttons then show a "coming soon" note. */
  download: "",
  /** Installer details for the /download/ page. Fill them in with each new installer. */
  version: "",
  released: "", // YYYY-MM-DD
  size: "", // e.g. "182 MB"
  sha256: "",
  logo: "/images/logo.png",
};

/** Header bar links. "Features" opens the mega menu and sits after About. */
export const NAV = [
  { to: "/", label: "Home" },
  { to: "/about/", label: "About" },
  { to: "/pricing/", label: "Pricing" },
  { to: "/blog/", label: "Blog" },
  { to: "/faq/", label: "FAQ" },
];

/** Full-screen menu: links with the preview text shown beside them. */
export const MENU = [
  { to: "/", label: "Home", d: "Schematics and boardviews for mobile repair technicians." },
  { to: "/about/", label: "About", d: "Why we built Schemax Schematics, and how we help technicians." },
  { to: "/#features", label: "Features", d: "Schematic and board viewers, layers, diode readings and airwires." },
  { to: "/pricing/", label: "Pricing", d: "Starter ₹99 for 1 month, Pro ₹999 for 1 year." },
  { to: "/blog/", label: "Blog", d: "Repair guides, new boards and app updates." },
  { to: "/contact/", label: "Contact", d: "Account, plan or model questions: fastest on WhatsApp." },
];

/** Features: the five tools shown on the home page and in the mega menu. */
export const FEATURES = [
  { k: "schematic", icon: "wave", group: "Diagnose", name: "Schematic viewer", short: "Search every page, occurrences list", h: "Read the circuit, find any signal.",
    d: "Search a net or part and every hit is highlighted. The occurrences panel lists them all, and the view glides smoothly to each one.",
    pts: ["Occurrences panel with every hit", "Whole word search on or off", "Page jump, rotate, zoom and reset to 100%"], alt: "Schematic of a charging circuit with a highlighted net" },
  { k: "boardview", icon: "board", group: "Diagnose", name: "Board viewer", short: "Every part, pad and net in its real place", h: "The real board, part by part.",
    d: "Click a pin and its whole net lights up. Step through the net pin by pin, check its details in the pin info panel, and switch between the top and bottom side.",
    pts: ["Search nets and parts", "Previous / next pin on a net", "Flip sides, rotate, fit to view"], alt: "Board view with a highlighted net and airwires between parts" },
  { k: "search", icon: "search", group: "Repair", name: "Schematic ⇄ board", short: "Find a net in both views", h: "One net, both views.",
    d: "Open a schematic and a board side by side. Double-click a net or part name in one view and the other highlights it, or right-click for Find Net and Find Component.",
    pts: ["Schematic and board side by side", "Double-click to cross-search", "Four view layouts"], alt: "Search linking a schematic net to parts on the board" },
  { k: "layers", icon: "cube", group: "Diagnose", name: "Layers & photo", short: "One layer at a time, photo overlay", h: "Look inside, and on top.",
    d: "Show one layer at a time or all of them. On boards with copper lines, jump to each piece of a net. Turn on the board photo and set its opacity.",
    pts: ["Show one layer or all of them", "Step along each piece of a net", "Board photo with opacity control"], alt: "Stacked circuit board layers separated to show traces on each layer" },
  { k: "diode", icon: "bolt", group: "Repair", name: "Diode & airwires", short: "Expected readings and net connections", h: "Know what your meter should read.",
    d: "Diode shows the expected diode-mode reading on each pin. Airwires draw every connection of a net, and the pin info panel shows the details of the pin you click.",
    pts: ["Diode readings on boards that include them", "Airwires for net connections", "Pin info panel"], alt: "Table of diode readings next to a multimeter display" },
] as const;

export const STEPS = [
  { t: "Find the model", d: "Search the library by brand and model, and check the S and B badges." },
  { t: "Open side by side", d: "Open the schematic and the board next to each other." },
  { t: "Find the net", d: "Search it on the board, step pin by pin and compare your meter with Diode." },
  { t: "Fix it", d: "Repair the fault, then measure again to confirm." },
];

/** Both plans include the same features; only the length differs. */
export const PLAN_FEATURES = ["Full cloud library", "Schematics and boardviews", "Schematic ⇄ board linking", "Diode readings", "UART Terminal", "Updates included"];

export const PLANS = [
  { name: "Starter", price: "₹99", period: "1 month", per: "month", tagline: "Every feature for one month. Ideal to try Schemax." },
  { name: "Pro", price: "₹999", period: "1 year", per: "year", tagline: "Every feature for a full year. Save ₹189 compared with 12 monthly plans.", featured: true },
];

/** Legal pages, in footer order. */
export const LEGAL = [
  { to: "/privacy-policy/", label: "Privacy Policy", short: "Privacy", d: "What we collect, why, and how we protect it." },
  { to: "/terms/", label: "Terms and Conditions", short: "Terms", d: "The rules for using our website, app and plans." },
  { to: "/refund-policy/", label: "Refund and Cancellation Policy", short: "Refunds", d: "When we refund a payment, and how to ask." },
  { to: "/delivery-policy/", label: "Shipping and Delivery Policy", short: "Delivery", d: "How and when your plan reaches your account." },
] as const;

type SeoInput = {
  title: string;
  description?: string;
  path: string;
  noindex?: boolean;
  /** Text after the title. Posts use a short one so the question stays visible in results. */
  suffix?: string;
  image?: string;
  lang?: "en" | "hi";
  /** Article pages: og:type article with published and modified dates (the sitemap reads them). */
  article?: { published: string; modified: string };
  /** Same page in other languages, e.g. { "en-IN": "/blog/x/", "hi-IN": "/hi/blog/y/", "x-default": "/blog/x/" }. */
  alternates?: Record<string, string>;
  /** Structured data for this page (one object or a list). */
  jsonLd?: object | object[];
};

/**
 * A file in public/ (images, favicon) with the site's base path in front. The base is "/" on the real
 * domain and "/web-tool/" on the GitHub Pages preview (BASE_PATH, see vite.config.ts).
 */
export const asset = (path: string) => import.meta.env.BASE_URL + path.replace(/^\/+/, "");

/**
 * A picture uploaded in the admin (/uploads/blog/…). Those files live only on the real server, so the
 * GitHub Pages preview loads them from the real domain.
 */
export const uploadUrl = (path: string) => (import.meta.env.BASE_URL === "/" ? path : SITE.url + path);

/** Full https URL of a site path, always with the trailing slash the pre-rendered pages use. */
export const absUrl = (path: string) =>
  /\.[a-z0-9]+$/i.test(path) ? SITE.url + path : SITE.url + (path === "/" ? "/" : `${path.replace(/\/$/, "")}/`);

/** Per-page title, description, canonical, Open Graph, hreflang and JSON-LD tags for meta(). */
export function seo({ title, description = SITE.description, path, noindex, suffix, image, lang = "en", article, alternates, jsonLd }: SeoInput) {
  const url = absUrl(path);
  const full = path === "/" ? title : `${title}${suffix ?? ` | ${SITE.name}`}`;
  const ld = jsonLd ? (Array.isArray(jsonLd) ? jsonLd : [jsonLd]) : [];
  return [
    { title: full },
    { name: "description", content: description },
    { tagName: "link", rel: "canonical", href: url },
    ...Object.entries(alternates ?? {}).map(([hl, p]) => ({ tagName: "link", rel: "alternate", hrefLang: hl, href: absUrl(p) })),
    { property: "og:type", content: article ? "article" : "website" },
    { property: "og:site_name", content: SITE.name },
    { property: "og:locale", content: lang === "hi" ? "hi_IN" : "en_IN" },
    { property: "og:title", content: full },
    { property: "og:description", content: description },
    { property: "og:url", content: url },
    { property: "og:image", content: SITE.url + (image ?? SITE.ogImage) },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { name: "twitter:card", content: "summary_large_image" },
    ...(article
      ? [
          { property: "article:published_time", content: article.published },
          { property: "article:modified_time", content: article.modified },
        ]
      : []),
    // Indexable pages let Google show the large share picture (Discover, image results).
    { name: "robots", content: noindex ? "noindex" : "max-image-preview:large" },
    ...ld.map((o) => ({ "script:ld+json": o })),
  ];
}

/** The app as a product with its two plans in rupees (pricing and download pages). */
export const softwareJsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "@id": `${SITE.url}/#app`,
  name: SITE.name,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Windows 10, Windows 11",
  description: SITE.description,
  url: `${SITE.url}/download/`,
  publisher: { "@id": `${SITE.url}/#org` },
  offers: PLANS.map((p) => ({
    "@type": "Offer",
    name: `${p.name}, ${p.period}`,
    price: p.price.replace(/[^\d]/g, ""),
    priceCurrency: "INR",
  })),
};
