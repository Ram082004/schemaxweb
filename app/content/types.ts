import type { CoverKind } from "~/components/blog/Cover";

/** Topic groups ("clusters"). Each has one pillar guide and shorter supporting guides. */
export type Cluster = "read" | "files" | "diagnose" | "panic" | "use" | "choose";

/**
 * One block of body text. Inline text supports **bold** and [links](/blog/slug/) only.
 * Internal links end with a slash: /blog/<slug>/ (English) or /hi/blog/<slug>/ (Hindi).
 */
export type Block =
  | { p: string } // paragraph
  | { h3: string } // small sub-heading inside a section
  | { ul: string[] } // bullet list
  | { ol: string[] } // numbered steps
  | { note: string } // highlighted tip or caution
  | { table: { head: string[]; rows: string[][] } };

export type Post = {
  /** Lowercase, hyphenated, no year. Becomes /blog/<slug>/ or /hi/blog/<slug>/. */
  slug: string;
  lang: "en" | "hi";
  /** The H1: the technician's question in their words, task first, brand last. */
  title: string;
  /** Shorter <title> (about 60 characters) when the H1 is long. */
  seoTitle?: string;
  /** Meta description, 140–160 characters, unique. */
  description: string;
  cluster: Cluster;
  pillar?: boolean;
  /** Publish date, YYYY-MM-DD. The post goes live on this date (see app/content/posts.ts). */
  date: string;
  /** Change only when the content really changes. */
  updated?: string;
  cover: CoverKind;
  /** Short label printed on the cover picture (2–3 words). */
  tag: string;
  /** Two or three sentences that answer the question outright. Shown first. */
  answer: string;
  /** The guide itself: numbered sections in reading order. */
  sections: { h: string; body: Block[] }[];
  /** Two to five traps technicians fall into. */
  mistakes: string[];
  /** Three to five short questions, shown as plain text (no FAQ rich result since May 2026). */
  faq: { q: string; a: string }[];
  /** Slug of the same guide in the other language. */
  alternate?: string;
  /** Sources for prices, quotes and facts from other sites. */
  sources?: { label: string; url: string }[];
  /** YouTube video id. Leave out until the walkthrough video exists. */
  video?: string;
  /** Board or model the steps were checked on. Leave out unless a technician really tested it. */
  tested?: string;

  // Posts written in the admin (/admin/, stored in the database) have these instead:
  /** The body as HTML (cleaned by the admin when saved). Replaces sections, mistakes and faq. */
  html?: string;
  /** Line under the title on the post page (instead of the description). */
  subtitle?: string;
  /** "On this page" entries: the H2 headings of `html`, which carry these ids. */
  toc?: { id: string; label: string }[];
  /** Uploaded cover picture (site path) and what it shows. Replaces the drawn cover. */
  image?: { src: string; alt: string };
  /** Category chosen in the admin, shown where guides show their topic. */
  category?: string;
};
