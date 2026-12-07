import { Link } from "react-router";
import { SITE, asset } from "~/lib/site";
import { Icon } from "../Icon";
import { Reveal } from "../Reveal";
import { SectionHead } from "./SectionHead";

/** Worded as on the app's own Sign in and Register screens (see public/images/schemax-signin.webp). */
const STEPS = [
  { t: "Download and install", d: "Get Schemax Schematics for Windows 10 or 11 from this site and open it." },
  { t: "Register in the app", d: "Press Register on the sign-in screen. Verify your email with a 6-digit code, or sign up with Google. Then choose a username, add your phone number and set a password." },
  { t: "Sign in and pick a plan", d: "Sign in with your username or email and password, or with Google. Then choose Starter or Pro and pay inside the app." },
];

const badge =
  "absolute grid h-7 w-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-amber-400 text-[.78rem] font-bold text-teal-950 shadow-[0_0_0_4px_rgba(251,191,36,.3),0_6px_14px_rgba(0,0,0,.25)]";

/**
 * The real sign-in screen of the app, with the step markers on its buttons.
 * Marker positions are percentages of the 385×570 screenshot.
 */
function SignInShot() {
  return (
    <figure className="rounded-[28px] bg-[radial-gradient(circle_at_85%_0%,rgba(255,255,255,.5),transparent_45%),linear-gradient(150deg,#ccfbf1,#5eead4)] p-5 sm:p-8 dark:bg-[radial-gradient(circle_at_85%_0%,rgba(45,212,191,.3),transparent_50%),linear-gradient(150deg,#0f766e,#042f2e)]">
      <div className="relative mx-auto w-full max-w-[300px] sm:max-w-[360px]">
        <img
          src={asset("/images/schemax-signin.webp")}
          alt="Schemax Schematics sign-in screen: username or email, password, Sign In, Register, HWID Reset and Sign in with Google"
          width={385}
          height={570}
          loading="lazy"
          className="w-full rounded-[18px] border border-white/60 shadow-[0_30px_60px_rgba(4,47,46,.3)]"
        />
        <span aria-hidden="true" className={badge} style={{ left: "90.9%", top: "58.8%" }}>3</span>
        <span aria-hidden="true" className={badge} style={{ left: "48.3%", top: "72.6%" }}>2</span>
        <span aria-hidden="true" className={badge} style={{ left: "90.6%", top: "72.6%" }}><Icon name="refresh" className="h-3.5 w-3.5" /></span>
      </div>
      <figcaption className="mt-5 flex flex-wrap justify-center gap-x-4 gap-y-1.5 text-[.85rem] font-medium text-teal-950 dark:text-teal-100">
        <span className="flex items-center gap-1.5"><b className="grid h-5 w-5 place-items-center rounded-full bg-amber-400 text-[.7rem] text-teal-950">2</b>Register</span>
        <span className="flex items-center gap-1.5"><b className="grid h-5 w-5 place-items-center rounded-full bg-amber-400 text-[.7rem] text-teal-950">3</b>Sign In</span>
        <span className="flex items-center gap-1.5"><b className="grid h-5 w-5 place-items-center rounded-full bg-amber-400 text-teal-950"><Icon name="refresh" className="h-3 w-3" /></b>HWID Reset (new PC)</span>
      </figcaption>
    </figure>
  );
}

/**
 * Account: how to register and sign in. Shown on several pages.
 * The website has no accounts or forms: everything happens in the desktop app.
 */
export function Account() {
  return (
    <section id="account" className="section">
      <div className="wrap">
        <SectionHead
          eyebrow="Your account"
          title="Register and sign in inside the app."
          lead="There is no sign-up or login on this website. You create your Schemax account and sign in inside the desktop app."
        />
        <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-14">
          <div>
            <Reveal className="grid gap-3" stagger={0.1}>
              {STEPS.map((s, i) => (
                <div key={s.t} className="grid grid-cols-[42px_1fr] gap-4 rounded-[20px] border border-line bg-surface p-4 shadow-[0_10px_30px_rgb(var(--sx-shadow)/.05)] sm:p-5">
                  <b className="grid h-[42px] w-[42px] place-items-center rounded-full border-2 border-teal-400 text-[1rem] text-brand">{i + 1}</b>
                  <span>
                    <b className="block text-[1.08rem] font-semibold">{s.t}</b>
                    <span className="mt-0.5 block text-[.94rem] text-muted">{s.d}</span>
                  </span>
                </div>
              ))}
              <div className="rounded-[20px] border border-teal-400/40 bg-brand-soft/60 px-5 py-4 text-[.94rem]">
                <b>New PC?</b> Open Schemax on the new PC, type your username and password on the sign-in screen and press <b>HWID Reset</b>. Your licence moves to the new PC. You can do this 3 times a month.
              </div>
            </Reveal>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link to="/#download" className="btn btn-dark max-sm:w-full"><Icon name="win" className="h-5 w-5" />Download for Windows</Link>
              <a href={SITE.whatsapp} target="_blank" rel="noopener" className="btn btn-line max-sm:w-full"><Icon name="wa" className="h-5 w-5 text-wa-deep dark:text-wa" />Help on WhatsApp</a>
            </div>
          </div>
          <Reveal>
            <SignInShot />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
