// Pictures of the five features: a real Schemax screenshot when SHOTS has one (public/images/features/KEY.webp),
// otherwise the drawn app picture below. Styles: app/styles/art.css.
import { asset } from "~/lib/site";

/** Real screenshots of Schemax, cropped and saved as WebP. Width and height keep the page from jumping while they load. */
const SHOTS: Partial<Record<string, { w: number; h: number }>> = {};

const BAR = (t: string) => `<div class="ui-bar"><i></i><i></i><i></i><span>${t}</span></div>`;

const ART: Record<string, string> = {
  boardview: `<div class="ui dk">${BAR("BoardView · Net VBAT_SYS")}<div class="ui-body sx-v">
    <svg viewBox="0 0 400 250" class="sx-svg" aria-hidden="true">
      <rect x="18" y="16" width="364" height="218" rx="22" fill="#0b3b37" stroke="#2dd4bf" stroke-opacity=".35"/>
      <g fill="#16504b" stroke="#5eead4" stroke-opacity=".25"><rect x="48" y="44" width="70" height="70" rx="6"/><rect x="150" y="40" width="54" height="40" rx="5"/><rect x="246" y="52" width="96" height="56" rx="6"/><rect x="64" y="152" width="46" height="46" rx="5"/><rect x="164" y="132" width="40" height="26" rx="4"/><rect x="232" y="146" width="62" height="40" rx="5"/><rect x="318" y="150" width="34" height="56" rx="4"/></g>
      <g fill="#c8a35a"><rect x="128" y="62" width="10" height="5"/><rect x="214" y="120" width="10" height="5"/><rect x="140" y="170" width="5" height="10"/><rect x="300" y="122" width="10" height="5"/><rect x="230" y="208" width="10" height="5"/></g>
      <g stroke="#fbbf24" stroke-width="2.4" stroke-dasharray="6 5" fill="none"><path d="M133 64 L219 122"/><path d="M219 122 L305 124"/><path d="M219 122 L142 175"/><path d="M219 122 L235 210"/></g>
      <g fill="#fbbf24"><circle cx="133" cy="64" r="5"/><circle cx="219" cy="122" r="7"/><circle cx="305" cy="124" r="5"/><circle cx="142" cy="175" r="5"/><circle cx="235" cy="210" r="5"/></g>
      <g font-family="Outfit,sans-serif" font-size="11" font-weight="600" fill="#ccfbf1"><text x="56" y="84">U1 CPU</text><text x="254" y="84">U2 PMIC</text><text x="226" y="118">C140</text></g>
    </svg>
    <div class="sx-tag">Net <b>VBAT_SYS</b> · 5 parts</div></div></div>`,
  schematic: `<div class="ui">${BAR("Schematic · Charging circuit · page 12")}<div class="ui-body sx-v sx-light">
    <svg viewBox="0 0 400 250" class="sx-svg" aria-hidden="true">
      <defs><pattern id="sxg" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M16 0H0V16" fill="none" stroke="#e3efec"/></pattern></defs>
      <rect width="400" height="250" fill="url(#sxg)"/>
      <g fill="none" stroke="#134e4a" stroke-width="2"><rect x="150" y="62" width="100" height="120" rx="4"/><path d="M40 90H150M40 150H150M250 80H330M250 122H360M250 164H330"/><path d="M330 80v30M318 110h24M322 116h16"/><path d="M330 164v28M318 192h24M322 198h16"/><path d="M84 90v26M74 116h20M74 122h20M84 122v14"/></g>
      <path d="M40 150H150M250 122H360" stroke="#0d9488" stroke-width="4" fill="none"/>
      <g font-family="Outfit,sans-serif" font-size="11" fill="#134e4a" font-weight="600"><text x="168" y="118">U2 · PMIC</text><text x="44" y="84">VBUS</text><text x="44" y="144">VBAT</text><text x="300" y="116">VBAT_SYS</text><text x="96" y="114">C140</text><text x="338" y="96">R21</text></g>
    </svg></div></div>`,
  layers: `<div class="ui dk">${BAR("Layers · Photo")}<div class="ui-body sx-v">
    <div class="sx-stack"><div class="sx-l l1"></div><div class="sx-l l2"></div><div class="sx-l l3"></div></div></div></div>`,
  search: `<div class="ui">${BAR("Search nets &amp; parts")}<div class="ui-body sx-search">
    <div class="sx-q"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>C140</div>
    <div class="sx-r on"><b>C140</b><span>Capacitor · 10 µF · VBAT_SYS</span><em>Board · Top</em></div>
    <div class="sx-r"><b>C1402</b><span>Capacitor · 100 nF · PP_1V8</span><em>Board · Top</em></div>
    <div class="sx-r"><b>C1405</b><span>Capacitor · 2.2 µF · VDD_CAM</span><em>Board · Bottom</em></div>
    <div class="sx-r"><b>VBAT_SYS</b><span>Net · 5 parts</span><em>Schematic p.12</em></div></div></div>`,
  diode: `<div class="ui">${BAR("Diode readings · Charging area")}<div class="ui-body sx-diode">
    <div class="sx-tbl"><p><span>Test point</span><span>Reference</span></p><p><span>VBUS</span><b>0.512</b></p><p class="hi"><span>VBAT_SYS</span><b>0.432</b></p><p><span>PP_1V8</span><b>0.381</b></p><p><span>VDD_CAM</span><b>0.465</b></p></div>
    <div class="sx-meter"><small>Your meter</small><b>0.431</b><span>✓ Matches reference</span></div></div></div>`,
};

export function FeatureArt({ k, alt, className = "" }: { k: string; alt: string; className?: string }) {
  const shot = SHOTS[k];
  if (shot) {
    return (
      <figure className={`fimg has-shot ${className}`} data-feature={k}>
        <img className="fshot" src={asset(`/images/features/${k}.webp`)} width={shot.w} height={shot.h} alt={alt} loading="lazy" decoding="async" />
      </figure>
    );
  }
  return <figure className={`fimg ${className}`} data-feature={k} role="img" aria-label={alt} dangerouslySetInnerHTML={{ __html: ART[k] }} />;
}
