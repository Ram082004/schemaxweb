// Illustrated post covers used until real post images are uploaded.
export type CoverKind = "board" | "board2" | "schematic" | "diode" | "layers" | "uart" | "key" | "phone";

const grid = (step: number) => {
  let g = "";
  for (let x = 0; x <= 400; x += step) g += `<line x1="${x}" y1="0" x2="${x}" y2="300"/>`;
  for (let y = 0; y <= 300; y += step) g += `<line x1="0" y1="${y}" x2="400" y2="${y}"/>`;
  return g;
};
const pins = (x: number, y: number, n: number, gap: number) =>
  Array.from({ length: n }, (_, i) => `<circle cx="${x + i * gap}" cy="${y}" r="2.5"/>`).join("");
const pts = Array.from({ length: 14 }, (_, i) => [60 + ((i * 67) % 290), 50 + ((i * 41) % 200)]);

const SVG: Record<CoverKind, string> = {
  board: `<rect width="400" height="300" fill="#042f2e"/><g opacity=".18" stroke="#5eead4">${grid(20)}</g>
    <rect x="70" y="40" width="260" height="220" rx="26" fill="#0f3d3a" stroke="#2dd4bf" stroke-width="2"/>
    <g fill="#134e4a" stroke="#99f6e4" stroke-width="1.5"><rect x="100" y="70" width="80" height="70" rx="6"/><rect x="200" y="74" width="50" height="40" rx="5"/><rect x="200" y="130" width="100" height="44" rx="6"/><rect x="104" y="170" width="50" height="50" rx="5"/><rect x="170" y="196" width="40" height="30" rx="4"/></g>
    <g fill="#5eead4">${pins(110, 150, 8, 10)}${pins(212, 184, 9, 10)}</g>
    <path d="M140 140v40h70v-60h40" fill="none" stroke="#fcd34d" stroke-width="3" stroke-dasharray="7 5"/><g fill="#fcd34d"><circle cx="140" cy="140" r="5"/><circle cx="250" cy="120" r="5"/></g>
    <text x="140" y="110" fill="#ccfbf1" font-size="14" font-weight="700" text-anchor="middle" font-family="Outfit,sans-serif">CPU</text>`,
  board2: `<rect width="400" height="300" fill="#063230"/><g opacity=".15" stroke="#99f6e4">${grid(25)}</g>
    <g stroke="#fcd34d" stroke-width="2" opacity=".9">${pts.slice(0, -1).map(([x, y], i) => `<line x1="${x}" y1="${y}" x2="${pts[i + 1][0]}" y2="${pts[i + 1][1]}"/>`).join("")}</g>
    <g fill="#5eead4">${pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6"/>`).join("")}</g>
    <rect x="24" y="250" width="150" height="30" rx="15" fill="#042f2e" stroke="#2dd4bf"/><text x="99" y="270" fill="#99f6e4" font-size="13" text-anchor="middle" font-family="JetBrains Mono,monospace">NET PP_VBAT</text>`,
  schematic: `<rect width="400" height="300" fill="#f0fdfa"/><g opacity=".6" stroke="#ccfbf1">${grid(20)}</g>
    <g fill="none" stroke="#0f766e" stroke-width="2.2"><rect x="150" y="80" width="100" height="140" rx="4"/>
    <path d="M40 110h110M40 150h50l8-10 12 20 12-20 12 20 8-10h8M40 190h110M250 100h70v40M250 160h110M250 200h40"/>
    <path d="M320 140v24m-14 0h28m-22 8h16m-10 8h4"/></g>
    <g fill="#0d9488">${[110, 150, 190].map((y) => `<circle cx="40" cy="${y}" r="4"/>`).join("")}</g>
    <text x="200" y="155" fill="#042f2e" font-size="16" font-weight="700" text-anchor="middle" font-family="Outfit,sans-serif">U3</text>
    <text x="44" y="100" fill="#0f766e" font-size="11" font-family="JetBrains Mono,monospace">VBUS</text><text x="262" y="92" fill="#0f766e" font-size="11" font-family="JetBrains Mono,monospace">VBAT</text>
    <path d="M40 110h110" stroke="#f59e0b" stroke-width="4" opacity=".6"/>`,
  diode: `<rect width="400" height="300" fill="#0d9488"/><circle cx="330" cy="40" r="120" fill="#14b8a6" opacity=".5"/>
    <rect x="120" y="36" width="160" height="230" rx="26" fill="#042f2e"/><rect x="138" y="56" width="124" height="70" rx="10" fill="#ccfbf1"/>
    <text x="200" y="104" fill="#042f2e" font-size="34" font-weight="700" text-anchor="middle" font-family="JetBrains Mono,monospace">0.432</text>
    <circle cx="200" cy="190" r="40" fill="none" stroke="#2dd4bf" stroke-width="6"/><path d="M200 190l22-22" stroke="#fcd34d" stroke-width="5" stroke-linecap="round"/>
    <circle cx="160" cy="248" r="7" fill="#5eead4"/><circle cx="240" cy="248" r="7" fill="#e11d48"/>`,
  layers: `<rect width="400" height="300" fill="#99f6e4"/>
    ${[0, 1, 2, 3].map((i) => `<path d="M200 ${70 + i * 40}l140 40-140 40-140-40z" fill="${["#042f2e", "#0f766e", "#14b8a6", "#5eead4"][i]}" opacity="${1 - i * 0.12}" stroke="#f0fdfa" stroke-width="2"/>`).join("")}
    <text x="30" y="40" fill="#042f2e" font-size="14" font-weight="700" font-family="JetBrains Mono,monospace">N / SHIFT+N</text>`,
  uart: `<rect width="400" height="300" fill="#021716"/><rect x="40" y="40" width="320" height="220" rx="14" fill="#042f2e" stroke="#115e59"/>
    <g fill="#115e59"><circle cx="62" cy="60" r="5"/><circle cx="80" cy="60" r="5"/><circle cx="98" cy="60" r="5"/></g>
    <g font-family="JetBrains Mono,monospace" font-size="13" fill="#5eead4">
    <text x="60" y="100">COM4 · 115200 · 8N1</text><text x="60" y="126" fill="#ccfbf1">[boot] start</text><text x="60" y="150" fill="#ccfbf1">[pmu] vbat ok</text>
    <text x="60" y="174" fill="#fcd34d">[warn] nand timeout</text><text x="60" y="198" fill="#ccfbf1">[boot] retry 1</text><text x="60" y="230">&gt; _</text></g>`,
  key: `<rect width="400" height="300" fill="#042f2e"/><circle cx="200" cy="150" r="130" fill="#0f766e" opacity=".35"/>
    <circle cx="150" cy="150" r="46" fill="none" stroke="#fcd34d" stroke-width="16"/><path d="M196 150h130v30M290 150v24" stroke="#fcd34d" stroke-width="16" fill="none" stroke-linecap="round"/>
    <text x="200" y="262" fill="#99f6e4" font-size="14" text-anchor="middle" font-family="JetBrains Mono,monospace">XXXX-XXXX-XXXX</text>`,
  phone: `<rect width="400" height="300" fill="#ccfbf1"/><circle cx="80" cy="260" r="140" fill="#99f6e4"/>
    <rect x="135" y="20" width="130" height="260" rx="26" fill="#042f2e"/><rect x="146" y="34" width="108" height="232" rx="16" fill="#0f766e"/>
    <g fill="#134e4a" stroke="#99f6e4" stroke-width="1.5"><rect x="158" y="52" width="44" height="40" rx="5"/><rect x="210" y="54" width="32" height="24" rx="4"/><rect x="158" y="104" width="84" height="30" rx="5"/><rect x="160" y="150" width="30" height="30" rx="4"/><rect x="200" y="150" width="42" height="56" rx="5"/></g>
    <path d="M180 92v12M226 78v26M175 134v16" stroke="#fcd34d" stroke-width="2.5" stroke-dasharray="5 4"/>`,
};

export function Cover({ kind, label = "", className = "" }: { kind: CoverKind; label?: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      className={`block h-full w-full ${className}`}
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      dangerouslySetInnerHTML={{ __html: SVG[kind] }}
    />
  );
}
