import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { Cover } from "../Cover";
import { TypeBadge } from "../bits";
import { BRANDS, POSTS, TYPES, fmtDate, postUrl } from "~/lib/posts";

// 09 · Search first — a big command-palette search with live results and keyboard control.
function Highlight({ text, q }: { text: string; q: string }) {
  if (!q) return <>{text}</>;
  const parts = text.split(new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "ig"));
  return <>{parts.map((s, i) => (s.toLowerCase() === q.toLowerCase() ? <mark key={i} className="rounded bg-amber-200 px-0.5 text-ink">{s}</mark> : s))}</>;
}

export default function D09Search() {
  const [q, setQ] = useState("");
  const [brand, setBrand] = useState("");
  const [type, setType] = useState("");
  const [cur, setCur] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    return POSTS.filter(
      (p) =>
        (!brand || p.brand === brand) &&
        (!type || p.type === type) &&
        (!s || [p.title, p.excerpt, p.brand, ...p.tags].join(" ").toLowerCase().includes(s)),
    );
  }, [q, brand, type]);

  useEffect(() => setCur(0), [q, brand, type]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const onInputKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setCur((c) => Math.min(c + 1, results.length - 1)); }
    if (e.key === "ArrowUp") { e.preventDefault(); setCur((c) => Math.max(c - 1, 0)); }
    if (e.key === "Enter" && results[cur]) navigate(postUrl(results[cur]));
  };

  const chip = (on: boolean) => `rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${on ? "border-teal-950 bg-teal-950 text-white dark:border-teal-700 dark:bg-teal-700" : "border-line bg-surface hover:border-teal-400"}`;

  return (
    <div className="bg-gradient-to-b from-teal-950 via-teal-950 to-page to-[420px] py-16">
      <div className="wrap max-w-3xl">
        <h2 className="text-center text-4xl font-bold tracking-tight text-white md:text-5xl">What are you fixing today?</h2>
        <p className="mt-3 text-center text-teal-200">Search by model, brand, fault or tool.</p>

        <div className="mt-8 overflow-hidden rounded-3xl bg-surface shadow-[0_30px_80px_-20px_rgba(4,47,46,.5)] ring-1 ring-line">
          <div className="flex items-center gap-3 border-b border-line px-5">
            <span className="text-xl text-brand" aria-hidden="true">⌕</span>
            <input
              ref={input}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={onInputKey}
              placeholder="Try “VBAT”, “Samsung” or “diode”"
              aria-label="Search posts"
              aria-controls="search-results"
              className="h-16 flex-1 bg-transparent text-lg outline-none"
            />
            <kbd className="rounded-md border border-line px-2 py-1 font-mono text-xs text-muted">Ctrl K</kbd>
          </div>
          <div className="flex flex-wrap gap-2 border-b border-line bg-soft/60 px-5 py-3">
            <button type="button" className={chip(!type)} onClick={() => setType("")}>All types</button>
            {TYPES.map((t) => <button key={t} type="button" className={chip(type === t)} onClick={() => setType(type === t ? "" : t)}>{t}</button>)}
            <select value={brand} onChange={(e) => setBrand(e.target.value)} aria-label="Brand" className="ml-auto rounded-full border border-line bg-surface px-3 py-1.5 text-sm">
              <option value="">All brands</option>
              {BRANDS.map((b) => <option key={b.name} value={b.name}>{b.name} ({b.count})</option>)}
            </select>
          </div>
          <ul id="search-results" className="max-h-[560px] overflow-y-auto p-2">
            {results.map((p, i) => (
              <li key={p.slug}>
                <Link
                  to={postUrl(p)}
                  onMouseEnter={() => setCur(i)}
                  className={`flex items-center gap-4 rounded-2xl p-3 transition ${i === cur ? "bg-soft ring-1 ring-teal-200" : ""}`}
                >
                  <span className="h-14 w-20 flex-none overflow-hidden rounded-xl"><Cover kind={p.cover} /></span>
                  <span className="min-w-0 flex-1">
                    <b className="block truncate font-semibold"><Highlight text={p.title} q={q.trim()} /></b>
                    <span className="text-sm text-muted">{p.brand} · {fmtDate(p.date)}</span>
                  </span>
                  <TypeBadge type={p.type} className="hidden sm:inline-flex" />
                  <span className={`text-brand ${i === cur ? "opacity-100" : "opacity-0"}`} aria-hidden="true">↵</span>
                </Link>
              </li>
            ))}
            {!results.length && <li className="p-10 text-center text-muted">No posts match. Try another word or <button type="button" className="font-semibold text-brand" onClick={() => { setQ(""); setBrand(""); setType(""); }}>clear filters</button>.</li>}
          </ul>
          <div className="flex justify-between border-t border-line px-5 py-3 text-xs text-muted">
            <span>{results.length} of {POSTS.length} posts</span>
            <span>↑ ↓ to move · Enter to open</span>
          </div>
        </div>
      </div>
    </div>
  );
}
