import type { Cluster, Post } from "./types";
import { postPath } from "./schedule";

export type { Cluster };
export { postPath };

/** Topic groups, in learning order. */
export const CLUSTERS: Record<Cluster, { name: string; hi: string }> = {
  read: { name: "Reading schematics", hi: "Schematic पढ़ना" },
  files: { name: "Board files & library", hi: "Board files और library" },
  diagnose: { name: "Diagnosis methods", hi: "Diagnosis के तरीके" },
  panic: { name: "Panic logs & UART", hi: "Panic logs और UART" },
  use: { name: "Using Schemax", hi: "Schemax इस्तेमाल करना" },
  choose: { name: "Choosing a tool", hi: "Tool चुनना" },
};
export const CLUSTER_ORDER = Object.keys(CLUSTERS) as Cluster[];

export const fmtDate = (d: string, lang: "en" | "hi" = "en") =>
  new Date(`${d}T00:00:00`).toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", { day: "numeric", month: "short", year: "numeric" });

/** What a card needs, without the body text. */
export type PostCard = {
  slug: string;
  lang: "en" | "hi";
  path: string;
  title: string;
  description: string;
  cluster: Cluster;
  pillar: boolean;
  date: string;
  cover: Post["cover"];
  tag: string;
  mins: number;
  scheduled: boolean;
};
