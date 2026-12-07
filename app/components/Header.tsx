import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { FEATURES, MENU, NAV, SITE } from "~/lib/site";
import { DownloadLink } from "./DownloadLink";
import { Icon, type IconName } from "./Icon";
import { Logo } from "./Logo";

export function Header() {
  const hd = useRef<HTMLElement>(null);
  const [solid, setSolid] = useState(false);
  const [mega, setMega] = useState(false);
  const [menu, setMenu] = useState(false);
  const { pathname, hash } = useLocation();

  // Close menus on navigation.
  useEffect(() => { setMega(false); setMenu(false); }, [pathname, hash]);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    // Share the header height with CSS (scroll padding, sticky cards).
    const ro = new ResizeObserver(() => document.documentElement.style.setProperty("--hd-h", `${hd.current!.offsetHeight}px`));
    ro.observe(hd.current!);
    return () => { window.removeEventListener("scroll", onScroll); ro.disconnect(); };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMega(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // Mega menu: hover on desktop, click / keyboard everywhere.
  const megaT = useRef<number>(undefined);
  const fine = () => matchMedia("(hover: hover) and (pointer: fine)").matches;

  const navCls = "inline-flex min-h-11 items-center gap-1 rounded-[10px] px-3.5 text-[.96rem] font-medium text-ink transition hover:bg-soft hover:text-brand";

  return (
    <>
      <header ref={hd} className="sticky top-0 z-50">

        <div className={`relative border-b border-line bg-surface transition-shadow duration-300 ${solid ? "shadow-[0_10px_30px_rgb(var(--sx-shadow)/.12)]" : ""}`}>
          <div className="wrap flex h-[68px] items-center gap-4 lg:gap-7">
            <Logo />
            <nav aria-label="Main" className="hidden items-center gap-0.5 lg:flex">
              {NAV.slice(0, 2).map((n) => (
                <NavLink key={n.to} to={n.to} end prefetch="intent" className={({ isActive }) => `${navCls} ${isActive ? "!text-brand" : ""}`}>{n.label}</NavLink>
              ))}
              <div
                onMouseEnter={() => { if (fine()) { clearTimeout(megaT.current); setMega(true); } }}
                onMouseLeave={() => { if (fine()) megaT.current = window.setTimeout(() => setMega(false), 180); }}
                onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setMega(false); }}
              >
                <button type="button" className={`${navCls} ${mega ? "bg-soft !text-brand" : ""}`} aria-expanded={mega} aria-controls="mega" onClick={() => setMega((v) => !v)}>
                  Features <Icon name="chev" className={`h-4 w-4 transition ${mega ? "rotate-180" : ""}`} />
                </button>
                <MegaMenu open={mega} onPick={() => setMega(false)} />
              </div>
              {NAV.slice(2).map((n) => (
                <NavLink key={n.to} to={n.to} prefetch="intent" className={({ isActive }) => `${navCls} ${isActive ? "!text-brand" : ""}`}>{n.label}</NavLink>
              ))}
            </nav>
            <div className="ml-auto flex items-center gap-2.5">
              <DownloadLink className="btn btn-dark btn-sm max-sm:hidden"><Icon name="win" className="h-[18px] w-[18px]" />Download</DownloadLink>
              <button
                type="button"
                onClick={() => setMenu(true)}
                aria-expanded={menu}
                aria-controls="sx-menu"
                id="sx-menu-btn"
                className="inline-flex min-h-11 items-center gap-2.5 rounded-full bg-deep pl-4 pr-1.5 lg:hidden text-[.95rem] font-semibold text-on-deep transition hover:scale-[1.03] hover:bg-deep-hover"
              >
                Menu
                <span aria-hidden="true" className="grid h-8 w-8 place-content-center gap-1 rounded-full bg-teal-400 dark:bg-teal-950">
                  <i className="block h-[1.5px] w-[13px] bg-teal-950 dark:bg-teal-300" />
                  <i className="block h-[1.5px] w-[13px] bg-teal-950 dark:bg-teal-300" />
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>
      <MenuOverlay open={menu} onClose={() => setMenu(false)} />
    </>
  );
}

function MegaMenu({ open, onPick }: { open: boolean; onPick: () => void }) {
  const groups = ["Diagnose", "Repair"] as const;
  return (
    <div
      id="mega"
      className={`absolute inset-x-0 top-full border-b border-line bg-surface shadow-[0_30px_60px_rgb(var(--sx-shadow)/.12)] transition duration-200 ${open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0"}`}
    >
      <div className="wrap grid grid-cols-[1fr_1fr_1.05fr] gap-3.5 pb-[30px] pt-[26px]">
        {groups.map((g) => (
          <div key={g}>
            <h6 className="mb-2 ml-3 text-[.72rem] font-semibold uppercase tracking-[.14em] text-muted">{g}</h6>
            {FEATURES.filter((f) => f.group === g).map((f) => (
              <Link key={f.k} to="/#features" onClick={onPick} className="group grid grid-cols-[42px_1fr] items-start gap-3 rounded-[14px] p-3 transition hover:bg-soft">
                <span className="grid h-[42px] w-[42px] place-items-center rounded-xl bg-brand-soft text-brand transition group-hover:bg-teal-950 group-hover:text-teal-300">
                  <Icon name={f.icon as IconName} />
                </span>
                <span>
                  <b className="block text-[.98rem] font-semibold">{f.name}</b>
                  <span className="block text-[.88rem] leading-snug text-muted">{f.short}</span>
                </span>
              </Link>
            ))}
          </div>
        ))}
        <div className="flex flex-col gap-3 rounded-[20px] bg-[radial-gradient(circle_at_85%_0%,rgba(45,212,191,.38),transparent_55%),linear-gradient(160deg,#115e59,#042f2e)] p-[22px] text-white">
          <div>
            <small className="block text-[.72rem] font-semibold uppercase tracking-[.14em] text-teal-300">Windows app</small>
            <b className="mb-1.5 mt-1 block text-[1.2rem] leading-tight">Schemax Desktop</b>
            <p className="text-[.9rem] font-light text-teal-100">Schematics and boardviews from one cloud library.</p>
            <Link to="/#download" onClick={onPick} className="inline-flex min-h-10 items-center gap-1.5 font-semibold text-teal-300">Download <Icon name="arrow" className="h-4 w-4" /></Link>
          </div>
          {/* Small app window */}
          <div aria-hidden="true" className="overflow-hidden rounded-[10px] border border-teal-300/25 bg-[#062b29] shadow-[0_14px_30px_rgba(0,0,0,.3)]">
            <div className="flex gap-[5px] bg-[#0a3a37] px-[9px] py-[7px]">{[0, 1, 2].map((i) => <i key={i} className="h-[7px] w-[7px] rounded-full bg-teal-100/35" />)}</div>
            <div className="grid h-[86px] grid-cols-[28%_1fr] gap-2 p-[9px]">
              <div className="grid content-start gap-[5px]">{[0, 1, 2, 3].map((i) => <i key={i} className={`h-1.5 rounded-sm ${i ? "bg-teal-100/20" : "bg-teal-400"}`} />)}</div>
              <div className="relative rounded-md bg-[repeating-linear-gradient(90deg,rgba(94,234,212,.12)_0_1px,transparent_1px_14px),repeating-linear-gradient(0deg,rgba(94,234,212,.12)_0_1px,transparent_1px_14px)]">
                <i className="absolute left-[18%] top-[22%] h-[52%] w-[44%] rounded border-[1.5px] border-dashed border-amber-400" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MenuOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ov = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const [origin, setOrigin] = useState<{ x: number; y: number } | null>(null);
  const { pathname } = useLocation();

  useEffect(() => {
    const btn = document.getElementById("sx-menu-btn");
    if (open) {
      const r = btn!.getBoundingClientRect();
      setOrigin({ x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) });
      setI(Math.max(0, MENU.findIndex((m) => m.to.replace(/\/$/, "") === pathname.replace(/\/$/, ""))));
      document.body.classList.add("lock");
      const t = setTimeout(() => ov.current?.querySelector<HTMLElement>("nav a")?.focus({ preventScroll: true }), 120);
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") onClose();
        if (e.key === "Tab") { // keep focus inside the open menu
          const f = [...ov.current!.querySelectorAll<HTMLElement>("a[href], button")].filter((x) => x.offsetParent !== null);
          const first = f[0], last = f[f.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
      };
      document.addEventListener("keydown", onKey);
      return () => { clearTimeout(t); document.removeEventListener("keydown", onKey); document.body.classList.remove("lock"); btn?.focus({ preventScroll: true }); };
    }
  }, [open]);

  const n = String(MENU.length).padStart(2, "0");
  return (
    <div
      ref={ov}
      id="sx-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      aria-hidden={!open}
      style={origin ? ({ "--ox": `${origin.x}px`, "--oy": `${origin.y}px` } as React.CSSProperties) : undefined}
      className={`h5-ov fixed inset-0 z-[100] grid grid-rows-[auto_1fr] overflow-y-auto bg-[#042f2e] bg-[image:radial-gradient(800px_500px_at_10%_100%,rgba(13,148,136,.25),transparent_60%)] text-white lg:grid-cols-[1.25fr_1fr] ${open ? "open" : ""}`}
    >
      <div className="flex h-[78px] items-center justify-between px-4 sm:px-6 lg:col-span-2">
        <Logo dark onClick={onClose} />
        <button type="button" onClick={onClose} className="inline-flex min-h-[46px] items-center gap-2.5 rounded-full border border-teal-100/20 bg-white/[.08] pl-5 pr-2 font-semibold">
          Close <span className="grid h-8 w-8 place-items-center rounded-full bg-teal-400 text-teal-950"><Icon name="x" className="h-4 w-4" /></span>
        </button>
      </div>

      <nav aria-label="Full menu" className="flex flex-col justify-start px-[6vw] pb-8 pt-8 lg:justify-center lg:pb-10 lg:pt-2.5">
        {MENU.map((m, k) => (
          <Link
            key={m.to}
            to={m.to}
            prefetch="intent"
            onClick={onClose}
            onMouseEnter={() => setI(k)}
            onFocus={() => setI(k)}
            tabIndex={open ? 0 : -1}
            style={{ "--i": k } as React.CSSProperties}
            className={`h5-link group flex w-max max-w-full items-center gap-3 py-0.5 lg:items-baseline lg:gap-[18px] text-[clamp(2.4rem,6vw,5.2rem)] font-bold leading-[1.1] tracking-[-0.045em] hover:text-white focus-visible:text-white ${i === k ? "text-white" : "text-teal-100/40"}`}
          >
            {/* Fixed width + same-width digits: every word starts at the same place. Phones: number beside its word; desktop: raised. */}
            <small className="w-7 shrink-0 text-[.85rem] font-semibold tabular-nums tracking-[.06em] text-teal-400 lg:-translate-y-[2em]">{String(k + 1).padStart(2, "0")}</small>
            {m.label}
            <span className={`text-[.5em] text-teal-400 transition ${i === k ? "opacity-100" : "-translate-x-2.5 opacity-0"}`}>→</span>
          </Link>
        ))}
      </nav>

      <aside aria-live="polite" className="mb-6 mr-6 hidden flex-col gap-4 rounded-[30px] border border-teal-300/15 bg-[linear-gradient(160deg,#0a3b38,#031f1e)] p-[30px] lg:flex">
        <span className="text-[.8rem] font-semibold tracking-[.12em] text-teal-300">{String(i + 1).padStart(2, "0")} / {n}</span>
        <div className="h5-art" data-v={(i % 5) + 1} aria-hidden="true"><i /><i /><i /></div>
        <h3 className="text-[1.8rem] tracking-[-0.03em]">{MENU[i].label}</h3>
        <p className="font-light text-teal-100">{MENU[i].d}</p>
        <MenuContacts />
      </aside>
      <div className="mx-[6vw] mb-8 lg:hidden">
        <MenuContacts />
        <DownloadLink className="btn btn-primary mt-3 w-full"><Icon name="win" />Download for Windows</DownloadLink>
      </div>
    </div>
  );
}

function MenuContacts() {
  const rows: { href: string; icon: IconName; t: string }[] = [
    { href: SITE.whatsapp, icon: "wa", t: `WhatsApp ${SITE.whatsappLabel}` },
    { href: SITE.youtube, icon: "yt", t: "YouTube @SchemaxSchematics" },
  ];
  return (
    <div className="mt-auto grid gap-2 border-t border-teal-300/15 pt-[18px] text-[.95rem] text-teal-100">
      {rows.map((r) => (
        <a key={r.icon} href={r.href} target="_blank" rel="noopener" className="flex min-h-9 items-center gap-2.5 hover:text-white">
          <Icon name={r.icon} className={`h-[18px] w-[18px] ${r.icon === "wa" ? "text-wa" : "text-teal-300"}`} />{r.t}
        </a>
      ))}
    </div>
  );
}
