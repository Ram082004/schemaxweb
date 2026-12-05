import { useEffect, useRef } from "react";
import { SITE } from "~/lib/site";
import { DownloadLink } from "../DownloadLink";
import { Icon } from "../Icon";

const CHIPS = ["Schematics", "BoardView", "Diode readings", "UART Terminal"];

const clamp = (v: number) => Math.min(1, Math.max(0, v));
/** Smooth 0→1 between a and b. */
const ease = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const px = (n: number) => `${Math.max(0, n).toFixed(1)}px`;

const title =
  "bg-[linear-gradient(110deg,#ffffff_0%,#99f6e4_45%,#2dd4bf_90%)] bg-clip-text pb-[.06em] font-extrabold leading-[.92] tracking-[-0.06em] text-transparent";

/**
 * Download: a desktop monitor you dive into, on every screen size.
 *
 * While the section is pinned, scrolling zooms into the monitor: the screen (a window that grows)
 * goes from a 16:10 monitor screen to the whole viewport, the bezel and stand slide out of view,
 * and the screen switches from the loading logo to the download panel.
 * The panel is laid out at full viewport size, so its text is never scaled or blurred.
 * #download sits where the dive has finished, so every "Download" link lands on the button.
 * Reduced motion: the finished panel, no pinning.
 */
export function Download() {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const bezel = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const stand = useRef<HTMLDivElement>(null);
  const boot = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const glare = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;

    const frame = () => {
      raf = 0;
      const st = stage.current!;
      const W = st.clientWidth;
      const H = st.clientHeight;
      const hd = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--hd-h")) || 68;
      const r = track.current!.getBoundingClientRect();
      const p = reduce.matches ? 1 : clamp((hd - r.top) / Math.max(1, r.height - H));

      // The monitor at rest: a 16:10 screen, bezel, chin, neck and base, centred in the stage.
      const sw0 = Math.min(W * 0.86, 980, H * 0.56 * 1.6);
      const sh0 = sw0 / 1.6;
      const b0 = Math.max(7, sw0 * 0.013);
      const chin = sh0 * 0.12, neck = sh0 * 0.2, base = sh0 * 0.032;
      const cy0 = (H - (sh0 + b0 * 2 + chin + neck + base)) / 2 + b0 + sh0 / 2;
      // Zoom until the screen covers the whole stage (portrait phones zoom further).
      const k = Math.max(W / sw0, H / sh0) * 1.02;

      const a = ease(0.04, 0.66, p);
      const s = Math.pow(k, a); // even-feeling zoom
      const cy = cy0 + (H / 2 - cy0) * a;
      const w = sw0 * s, h = sh0 * s, b = b0 * s;
      const L = W / 2 - w / 2, T = cy - h / 2;

      const rad = 6 * (1 - a);
      screen.current!.style.clipPath = `inset(${px(T)} ${px(W - L - w)} ${px(H - T - h)} ${px(L)} round ${rad.toFixed(1)}px)`;
      const br = Math.min(16 * s, 40);
      bezel.current!.style.clipPath = `inset(${px(T - b)} ${px(W - L - w - b)} ${px(H - T - h - b)} ${px(L - b)} round ${br.toFixed(1)}px ${br.toFixed(1)}px 0 0)`;

      const sd = stand.current!;
      const gw = sw0 + b0 * 2;
      sd.style.width = `${gw.toFixed(1)}px`;
      sd.style.setProperty("--chin", `${chin.toFixed(1)}px`);
      sd.style.setProperty("--neck", `${neck.toFixed(1)}px`);
      sd.style.setProperty("--base", `${base.toFixed(1)}px`);
      sd.style.opacity = "1";
      sd.style.transform = `translate(${(W / 2 - gw / 2).toFixed(1)}px, ${(T + h + b).toFixed(1)}px) scale(${s.toFixed(4)})`;

      const gl = glare.current!;
      gl.style.width = `${sw0.toFixed(1)}px`;
      gl.style.height = `${sh0.toFixed(1)}px`;
      gl.style.transform = `translate(${L.toFixed(1)}px, ${T.toFixed(1)}px) scale(${s.toFixed(4)})`;
      gl.style.opacity = String(1 - a);

      const bs = Math.min(1, sw0 / 460) * s;
      boot.current!.style.opacity = String(1 - ease(0.26, 0.48, p));
      boot.current!.style.transform = `translateY(${(cy - H / 2).toFixed(1)}px) scale(${bs.toFixed(3)})`;

      const c = ease(0.42, 0.74, p);
      const pn = panel.current!;
      pn.style.opacity = String(c);
      pn.style.transform = `translateY(${((1 - c) * 28).toFixed(1)}px) scale(${(0.96 + 0.04 * c).toFixed(3)})`;
      pn.style.visibility = c < 0.02 ? "hidden" : "visible";
      pn.style.pointerEvents = c > 0.5 ? "auto" : "none";
    };

    const on = () => { if (!raf) raf = requestAnimationFrame(frame); };
    frame();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    reduce.addEventListener("change", on);
    const ro = new ResizeObserver(on);
    ro.observe(stage.current!);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      reduce.removeEventListener("change", on);
      ro.disconnect();
    };
  }, []);

  return (
    <section className="relative">
      <span id="download" aria-hidden="true" className="dl-anchor" />
      <div ref={track} className="dl-track">
        <div ref={stage} className="dl-stage">
          {/* Stand: chin, neck, base and floor shadow */}
          <div ref={stand} aria-hidden="true" className="dl-stand">
            <div className="mon-chin" />
            <div className="mon-neck" />
            <div className="mon-base" />
          </div>
          <div ref={bezel} aria-hidden="true" className="dl-bezel" />

          <div ref={screen} className="mon-screen dl-screen">
            {/* Loading screen shown before the "app" opens */}
            <div ref={boot} aria-hidden="true" className="absolute inset-0 grid place-items-center opacity-0">
              <div className="grid justify-items-center gap-4 text-center">
                <img src="/images/logo-light.png" alt="" width={84} height={84} className="h-[84px] w-[84px]" />
                <b className="whitespace-nowrap text-[1.9rem] font-bold tracking-[-0.02em]">Schemax <span className="text-teal-300">Schematics</span></b>
                <span className="relative h-1.5 w-[220px] overflow-hidden rounded-full bg-white/15">
                  <i className="dl-load absolute inset-y-0 left-0 rounded-full bg-teal-400" />
                </span>
              </div>
            </div>

            {/* Download panel, laid out at full stage size */}
            <div ref={panel} className="absolute inset-0 grid place-items-center overflow-hidden px-5 py-6 text-center">
              <div className="grid w-full max-w-[880px] justify-items-center">
                <img src="/images/logo-light.png" alt="" width={64} height={64} className="mb-4 h-12 w-12 sm:mb-5 sm:h-16 sm:w-16 [@media(max-height:520px)]:hidden" />
                <h2 className={`${title} mb-4 text-[clamp(2.3rem,min(8.5vw,9vh),6.4rem)]`}>Schemax Desktop App.</h2>
                <p className="mb-6 max-w-[560px] text-[1rem] font-light text-teal-100 sm:text-[1.1rem] [@media(max-height:620px)]:hidden">
                  Schematics and boardviews from one cloud library, side by side in one Windows app.
                </p>
                <div className="mb-7 flex flex-wrap justify-center gap-2 sm:gap-2.5 [@media(max-height:560px)]:hidden">
                  {CHIPS.map((t) => (
                    <span key={t} className="rounded-full border border-teal-200/25 bg-white/[.07] px-4 py-1.5 text-[.9rem] font-medium sm:px-[18px] sm:py-2 sm:text-[.95rem]">{t}</span>
                  ))}
                </div>
                <DownloadLink className="inline-flex min-h-[68px] w-full max-w-[340px] items-center justify-center gap-3.5 rounded-full bg-teal-400 py-3.5 pl-[26px] pr-[34px] text-left text-teal-950 shadow-[0_24px_60px_rgba(45,212,191,.35)] transition hover:-translate-y-0.5 hover:bg-teal-300 sm:w-auto sm:max-w-none">
                  <Icon name="win" className="h-[26px] w-[26px]" />
                  <span>
                    <b className="block text-[1.08rem] font-bold leading-[1.2]">Download for Windows</b>
                    <small className="block text-[.8rem] font-medium opacity-75">Windows 10 &amp; 11 · 64-bit</small>
                  </span>
                </DownloadLink>
                <p className="mx-auto mt-4 max-w-[420px] rounded-[14px] border border-dashed border-teal-300/40 bg-white/[.06] px-3.5 py-2.5 text-[.88rem] text-teal-100 min-[861px]:hidden [@media(max-height:640px)]:hidden">
                  Schemax is a Windows app. Open this page on your computer, or{" "}
                  <a href="mailto:?subject=Download%20Schemax%20Desktop%20for%20Windows" className="font-semibold text-white underline underline-offset-[3px]">email yourself the link</a>.
                </p>
                <p className="mt-4 text-[.92rem] text-teal-100/80 sm:mt-5 sm:text-[.95rem]">
                  New to board-level repair?{" "}
                  <a href={SITE.youtube} target="_blank" rel="noopener" className="font-medium text-teal-300 underline underline-offset-[3px]">Watch our tutorials on YouTube</a>
                </p>
              </div>
            </div>

            <div ref={glare} aria-hidden="true" className="dl-glare mon-glare" />
          </div>
        </div>
      </div>
    </section>
  );
}
