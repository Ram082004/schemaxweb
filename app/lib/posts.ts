import type { CoverKind } from "~/components/blog/Cover";

// SAMPLE POSTS for the design previews. Replace with real posts (task 2, next step).
export type Post = {
  slug: string;
  title: string;
  excerpt: string;
  brand: string; // category
  type: "Boardview" | "Schematic" | "Guide" | "Update";
  date: string; // YYYY-MM-DD
  read: number; // minutes
  cover: CoverKind;
  tags: string[];
};

export const POSTS: Post[] = [
  { slug: "vivo-y39-pro-5g-boardview", title: "Vivo Y39 Pro 5G multilayer boardview added", excerpt: "Multilayer boardview with reference net names. Open it next to the schematic and view one layer at a time.", brand: "Vivo", type: "Update", date: "2026-12-04", read: 2, cover: "layers", tags: ["Boardview", "Multilayer"] },
  { slug: "oppo-f31-pro-5g-boardview", title: "Oppo F31 Pro 5G boardview added", excerpt: "New board in the library. Search nets and parts and step pin by pin.", brand: "OPPO", type: "Update", date: "2026-12-04", read: 2, cover: "board2", tags: ["Boardview"] },
  { slug: "find-any-net-pdf-pcb", title: "Find any net in seconds with the PDF + PCB layout", excerpt: "Open the schematic and the board side by side, then double-click a net in one view to find it in the other.", brand: "Schemax", type: "Guide", date: "2026-12-03", read: 6, cover: "board", tags: ["PDF + PCB", "Find Net"] },
  { slug: "galaxy-a15-no-charging", title: "Galaxy A15 no charging: where to start on the board", excerpt: "Follow VBUS from the port to the charging IC on the schematic, then find each part on the board.", brand: "Samsung", type: "Guide", date: "2026-12-02", read: 7, cover: "schematic", tags: ["No charging", "VBUS"] },
  { slug: "honor-view-20-boardview", title: "Honor View 20 boardview added", excerpt: "Board file with top and bottom sides. Switch sides and fit it to the screen for quick work.", brand: "Honor", type: "Update", date: "2026-12-02", read: 2, cover: "board", tags: ["Boardview"] },
  { slug: "redmi-note-13-diode-readings", title: "Redmi Note 13: reading diode values on the board", excerpt: "Compare your meter's diode-mode reading with the value on each pin and spot a short before you lift a part.", brand: "Redmi", type: "Guide", date: "2026-11-30", read: 8, cover: "diode", tags: ["Diode", "Short"] },
  { slug: "realme-narzo-20-pro-schematic", title: "Realme Narzo 20 Pro schematic walkthrough", excerpt: "Power rails, PMIC and charging path: a page-by-page look at the schematic.", brand: "Realme", type: "Schematic", date: "2026-11-28", read: 6, cover: "schematic", tags: ["Schematic", "PMIC"] },
  { slug: "uart-terminal-boot-logs", title: "Read boot logs with the UART Terminal", excerpt: "Pick the COM port, set the speed, and switch between text and hex. Save or log everything to a file.", brand: "Schemax", type: "Guide", date: "2026-11-26", read: 5, cover: "uart", tags: ["UART", "COM port"] },
  { slug: "iphone-13-boardview-guide", title: "iPhone 13: schematic and boardview side by side", excerpt: "Use the pin info panel and Find Component to move from a schematic page to the exact part on the board.", brand: "Apple", type: "Boardview", date: "2026-11-24", read: 7, cover: "phone", tags: ["iPhone", "Boardview"] },
  { slug: "xiaomi-14-power-rails", title: "Xiaomi 14 schematic: power rails overview", excerpt: "Where each main rail starts and which parts it feeds, so you know what to measure first.", brand: "Xiaomi", type: "Schematic", date: "2026-11-22", read: 6, cover: "schematic", tags: ["Schematic", "Power"] },
  { slug: "blackshark-4-pro-boardview", title: "BlackShark 4 Pro boardview added", excerpt: "New boardview with diode readings. Turn on Airwires to see every connection of a net.", brand: "BlackShark", type: "Update", date: "2026-11-20", read: 2, cover: "board2", tags: ["Boardview", "Airwires"] },
  { slug: "oneplus-nord-ce-3-vbat-short", title: "OnePlus Nord CE 3: finding a short on VBAT", excerpt: "Use diode readings and airwires to narrow a VBAT short down to one part.", brand: "OnePlus", type: "Guide", date: "2026-11-18", read: 8, cover: "diode", tags: ["Short", "VBAT"] },
  { slug: "layers-and-board-photo", title: "Layers and board photo: see under the shield", excerpt: "Show one layer or all of them, step along a net, and fade the board photo in and out.", brand: "Schemax", type: "Guide", date: "2026-11-16", read: 4, cover: "layers", tags: ["Layers", "Board photo"] },
  { slug: "activate-pro-with-key", title: "Activate Pro with your key", excerpt: "Enter your activation key in the Home tab to unlock the full library on your PC.", brand: "Schemax", type: "Guide", date: "2026-11-14", read: 3, cover: "key", tags: ["Account", "Pro"] },
];

export const fmtDate = (d: string, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }) =>
  new Date(`${d}T00:00:00`).toLocaleDateString("en-IN", opts);

// Placeholder until the post page exists (next step of task 2).
export const postUrl = (_p: Post) => "#";

export const BRANDS = Object.entries(
  POSTS.reduce<Record<string, number>>((acc, p) => ((acc[p.brand] = (acc[p.brand] || 0) + 1), acc), {}),
)
  .map(([name, count]) => ({ name, count }))
  .sort((a, b) => a.name.localeCompare(b.name));

export const TYPES = ["Boardview", "Schematic", "Guide", "Update"] as const;

export const TYPE_STYLE: Record<Post["type"], string> = {
  Boardview: "bg-blue-100 text-blue-800 dark:bg-blue-400/15 dark:text-blue-200",
  Schematic: "bg-rose-100 text-rose-800 dark:bg-rose-400/15 dark:text-rose-200",
  Guide: "bg-teal-100 text-teal-800 dark:bg-teal-400/15 dark:text-teal-200",
  Update: "bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-200",
};
