import { useState } from "react";
import { Link } from "react-router";
import type { Route } from "./+types/download";
import { PageHead } from "~/components/PageHead";
import { DownloadLink } from "~/components/DownloadLink";
import { Account } from "~/components/sections/Account";
import { findPost } from "~/content/posts.server";
import { postPath } from "~/content/meta";
import { PLANS, SITE, seo, softwareJsonLd } from "~/lib/site";

/** Link to the setup guide, once it is live. */
export function loader() {
  const g = findPost("schemax-download-and-setup", "en");
  return { guide: g ? postPath(g) : null };
}

export const meta: Route.MetaFunction = () =>
  seo({
    title: "Download Schemax for Windows",
    description: "Download Schemax Schematics for Windows 10 and 11 (64-bit). Version, release date, SHA256 checksum and system requirements, then set up your account inside the app.",
    path: "/download",
    jsonLd: softwareJsonLd,
  });

// From the app's REQUIREMENTS.txt.
const REQ: [string, string, string][] = [
  ["Windows", "Windows 10 (version 1809 or later) or Windows 11, 64-bit", "Windows 11, 64-bit"],
  ["Processor", "Intel Core i3 or AMD equivalent, 2.0 GHz", "Intel Core i5/i7 or AMD Ryzen 5/7, 3.0 GHz"],
  ["Memory (RAM)", "4 GB (8 GB recommended)", "16 GB or more"],
  ["Disk space", "500 MB for the app, plus space for your files", "SSD"],
  ["Graphics", "DirectX 11, 1280 × 720 screen", "2 GB graphics card, 1920 × 1080 or higher"],
  ["Internet", "Needed for the cloud library and updates", "Broadband, 10 Mbps or faster"],
];

export default function Download({ loaderData }: Route.ComponentProps) {
  const { guide } = loaderData;
  const rows: [string, string][] = [
    ["Version", SITE.version],
    ["Released", SITE.released ? new Date(`${SITE.released}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : ""],
    ["Size", SITE.size],
    ["Works on", "Windows 10 and 11, 64-bit"],
  ];
  return (
    <>
      <PageHead eyebrow="Download" title="Schemax for Windows." lead="One installer for Windows 10 and 11. Install it, create your account inside the app, then pick Starter or Pro." />

      <section className="py-10 min-[761px]:py-14">
        <div className="wrap grid gap-6 lg:grid-cols-[1.05fr_1fr] lg:gap-8">
          <div className="card !p-6 min-[761px]:!p-8">
            <h2 className="text-2xl font-bold tracking-tight text-ink">Get the installer</h2>
            <p className="mt-2 text-muted">Download only from this page. Then check the file's SHA256 below before you install it.</p>
            <DownloadLink className="btn btn-dark mt-5">Download for Windows</DownloadLink>
            {!SITE.download && <p className="mt-3 text-[.92rem] text-muted">The download link is coming soon. Until then, message us on <a href={SITE.whatsapp} target="_blank" rel="noopener" className="font-medium text-brand underline underline-offset-[3px]">WhatsApp</a> for the installer.</p>}
            <dl className="mt-6 divide-y divide-line rounded-2xl border border-line">
              {rows.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[120px_1fr] gap-3 px-4 py-3 text-[.95rem]">
                  <dt className="text-muted">{k}</dt>
                  <dd className="font-medium text-ink">{v || <span className="font-normal text-muted">Shown here with the installer</span>}</dd>
                </div>
              ))}
              <div className="px-4 py-3 text-[.95rem]">
                <dt className="text-muted">SHA256</dt>
                <dd className="mt-1">{SITE.sha256 ? <Sha value={SITE.sha256} /> : <span className="text-muted">Shown here with the installer</span>}</dd>
              </div>
            </dl>
          </div>

          <div className="card !p-6 min-[761px]:!p-8">
            <h2 className="text-2xl font-bold tracking-tight text-ink">Check the file, then install</h2>
            <ol className="mt-4 grid gap-3.5">
              {[
                <>Open <b className="text-ink">PowerShell</b> in the folder where you saved the installer.</>,
                <>Run <code className="rounded-md bg-soft px-1.5 py-0.5 font-mono text-[.85em] text-ink">Get-FileHash &lt;file name&gt; -Algorithm SHA256</code>, or in Command Prompt <code className="rounded-md bg-soft px-1.5 py-0.5 font-mono text-[.85em] text-ink">certutil -hashfile &lt;file name&gt; SHA256</code>.</>,
                <>The long code it prints must match the SHA256 on this page, letter for letter. If it does not, delete the file and download it again.</>,
                <>Run the installer. Windows asks for administrator rights. Microsoft Edge WebView2 is added automatically if your PC does not have it.</>,
                <>Open Schemax and create your account inside the app, then pick a plan: {PLANS.map((p) => `${p.name} ${p.price} for ${p.period}`).join(" or ")}. Pay inside the app by UPI or card.</>,
              ].map((s, i) => (
                <li key={i} className="relative pl-10 text-muted">
                  <span className="absolute left-0 top-0 grid h-7 w-7 place-items-center rounded-full bg-brand-soft text-[.8rem] font-semibold text-brand">{i + 1}</span>
                  {s}
                </li>
              ))}
            </ol>
            <p className="mt-5 rounded-2xl border border-teal-400/40 bg-brand-soft/60 px-4 py-3 text-[.95rem] text-ink">
              Moving to a new PC? Sign in on the new PC and press <b>HWID Reset</b> on the sign-in screen. It moves your plan to the new PC, up to 3 times a month.
            </p>
            {guide && (
              <p className="mt-4 text-[.95rem]">
                <Link to={guide} prefetch="intent" className="font-medium text-brand underline decoration-teal-400/50 underline-offset-[3px] hover:decoration-teal-400">Full setup guide, step by step →</Link>
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="pb-10 min-[761px]:pb-14">
        <div className="wrap">
          <h2 className="mb-4 text-2xl font-bold tracking-tight text-ink">System requirements</h2>
          <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
            <table className="w-full min-w-[560px] border-collapse text-left text-[.95rem]">
              <thead className="bg-soft text-ink">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold"><span className="sr-only">Part</span></th>
                  <th scope="col" className="px-4 py-3 font-semibold">Minimum</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Recommended</th>
                </tr>
              </thead>
              <tbody>
                {REQ.map(([k, min, rec]) => (
                  <tr key={k} className="border-t border-line">
                    <th scope="row" className="px-4 py-3 font-semibold text-ink">{k}</th>
                    <td className="px-4 py-3 text-muted">{min}</td>
                    <td className="px-4 py-3 text-muted">{rec}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-[.92rem] text-muted">Also needed: .NET Framework 4.8 or later (already on most Windows 10 and 11 PCs). A bigger screen makes the schematic and board side by side easier to read.</p>
        </div>
      </section>

      <Account />
    </>
  );
}

/** SHA256 with a copy button. */
function Sha({ value }: { value: string }) {
  const [done, setDone] = useState(false);
  return (
    <span className="flex flex-wrap items-center gap-2">
      <code className="break-all rounded-lg bg-soft px-2 py-1 font-mono text-[.82rem] text-ink">{value}</code>
      <button
        type="button"
        className="rounded-full border border-line px-3 py-1 text-[.82rem] font-medium text-brand transition hover:border-teal-400"
        onClick={() => navigator.clipboard?.writeText(value).then(() => { setDone(true); setTimeout(() => setDone(false), 1600); })}
      >
        {done ? "Copied" : "Copy"}
      </button>
    </span>
  );
}
