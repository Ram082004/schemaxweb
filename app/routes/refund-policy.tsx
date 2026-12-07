import type { Route } from "./+types/refund-policy";
import { Link } from "react-router";
import { LegalPage, ReachUs, mailHref, waHref } from "~/components/LegalPage";
import { SITE, seo } from "~/lib/site";

const WA = "Hi, I have a question about a refund. Order: ";
const SUBJECT = "Refund request";

export const meta: Route.MetaFunction = () =>
  seo({
    title: "Refund and Cancellation Policy",
    description: "Schemax Schematics refunds only payment errors: a duplicate payment, or a paid plan that could not be activated. How to ask, refund times and cancelling.",
    path: "/refund-policy",
  });

const sections = [
  {
    id: "when",
    title: "When we give a refund",
    body: (
      <>
        <p>We refund a payment only when something went wrong:</p>
        <div className="cases">
          <div>
            <b>Duplicate payment</b>You were charged more than once for the same plan. We refund the extra payment.
          </div>
          <div>
            <b>Plan not activated</b>You paid, but we could not activate the plan on your account. We refund the full amount.
          </div>
        </div>
      </>
    ),
  },
  {
    id: "not",
    title: "When we do not give a refund",
    body: (
      <>
        <p>In all other cases, payments are not refunded. For example, when:</p>
        <ul>
          <li>you change your mind after paying</li>
          <li>you did not use the plan, or used it only for a short time</li>
          <li>your new plan is queued and has not started yet</li>
        </ul>
        <p className="note">Paid for the wrong Schemax account? Contact us with your order ID and we will help.</p>
      </>
    ),
  },
  {
    id: "incomplete",
    title: "Payments that did not complete",
    body: (
      <p>
        If an online payment failed or was not completed, but money was taken from your account, you do not need to ask us. Your plan will start
        automatically, or the money will be refunded.
      </p>
    ),
  },
  {
    id: "ask",
    title: "How to ask for a refund",
    body: (
      <>
        <p>For a duplicate payment, or a paid plan that could not be activated, contact us with your order ID (it is on your payment receipt):</p>
        <div className="cases">
          <div>
            <b>WhatsApp</b>
            <a href={waHref(WA)} target="_blank" rel="noopener">{SITE.whatsappLabel}</a>
          </div>
          {SITE.email && (
            <div>
              <b>Email</b>
              <a href={mailHref(SUBJECT)} className="break-all">{SITE.email}</a>
            </div>
          )}
        </div>
        <p>Please send us:</p>
        <ol>
          <li>your order ID</li>
          <li>the username or email address of your Schemax account</li>
          <li>a short note on what went wrong</li>
        </ol>
        <p>We check the payment and reply to you. If we could not activate a plan you paid for, we start it or refund you even if you do not ask.</p>
      </>
    ),
  },
  {
    id: "money",
    title: "How you get your money back",
    body: (
      <ul>
        <li>
          We refund to the original payment method: the same card, UPI account, bank account or wallet you paid with. If the payment is more than 6 months
          old, we pay it back by bank transfer instead, to a bank account you give us.
        </li>
        <li>After we approve a refund, the money usually reaches you in <strong>5-7 working days</strong>. Your bank may take longer to show it.</li>
        <li>We email you when the refund is processed.</li>
        <li>When a payment is refunded, the plan bought with it is removed from your account.</li>
      </ul>
    ),
  },
  {
    id: "cancel",
    title: "Cancelling an order",
    body: (
      <>
        <ul>
          <li><strong>Before you pay:</strong> you can cancel at any time. Close the payment window, or simply do not pay. Nothing is charged, and an unpaid order closes by itself.</li>
          <li><strong>After you pay:</strong> the order cannot be cancelled. Once a plan is on your account, it cannot be cancelled or refunded, except in the cases in section 1.</li>
          <li><strong>Queued renewals:</strong> a plan that is waiting to start when your current plan ends is a paid plan too. It cannot be cancelled or refunded, except in the cases in section 1.</li>
        </ul>
        <p className="note">Plans do not renew by themselves. We never charge you again unless you buy a new plan.</p>
      </>
    ),
  },
  {
    id: "contact",
    title: "Contact us",
    body: (
      <p>
        Questions about this policy? <ReachUs waText={WA} mailSubject={SUBJECT} />. See also our <Link to="/contact/">Contact page</Link>,{" "}
        <Link to="/terms/">Terms and Conditions</Link> and <Link to="/delivery-policy/">Shipping and Delivery Policy</Link>.
      </p>
    ),
  },
];

export default function Refund() {
  return (
    <LegalPage
      path="/refund-policy/"
      title="Refund and Cancellation Policy"
      updated="5 December 2026"
      lead="When we refund a payment, how to ask, how long it takes, and when an order can be cancelled."
      intro={
        <p>
          {SITE.name} sells plans: online access to our schematics and boardview files in the Schemax desktop app. A plan bought online is added to your
          account as soon as the payment succeeds. If your paid plan is still running, the new plan is queued and starts when your current plan ends.{" "}
          <strong>Payments are not refunded, except in the two cases below.</strong>
        </p>
      }
      glance={[
        { k: "Refunded", v: "Duplicate payments and plans we could not activate." },
        { k: "Not refunded", v: "Change of mind, or an unused plan." },
        { k: "Refund time", v: "Usually 5-7 working days." },
        { k: "Auto-renew", v: "Never. Plans are one-time payments." },
      ]}
      sections={sections}
      waText={WA}
      mailSubject={SUBJECT}
    />
  );
}
