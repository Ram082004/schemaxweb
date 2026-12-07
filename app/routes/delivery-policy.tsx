import type { Route } from "./+types/delivery-policy";
import { Link } from "react-router";
import { LegalPage, ReachUs } from "~/components/LegalPage";
import { SITE, seo } from "~/lib/site";

const WA = "Hi, I paid but my plan is not active. Order: ";
const SUBJECT = "Payment done, plan not active";

export const meta: Route.MetaFunction = () =>
  seo({
    title: "Shipping and Delivery Policy",
    description: "Schemax Schematics plans are digital, so nothing is shipped. Paid online? Your plan is added to your account at once. A key adds your plan when you enter it.",
    path: "/delivery-policy",
  });

const sections = [
  {
    id: "shipping",
    title: "No shipping",
    body: <p>Nothing is sent by post or courier, and there are no shipping charges. Your plan is delivered online, to your Schemax account.</p>,
  },
  {
    id: "starts",
    title: "When your plan starts",
    body: (
      <div className="cases">
        <div>
          <b>Paid online in the Schemax app?</b>
          Your plan is added to your Schemax account right after the payment succeeds. Sometimes the bank needs a few minutes to confirm the payment. You do
          not need an activation key: sign in to the Schemax app with the same account to use your plan.
        </div>
        <div>
          <b>Bought on WhatsApp or from an authorised reseller?</b>
          You get an activation key. Enter it in the Schemax app (Home tab, Activation Key). Your plan is added when you enter it.
        </div>
        <div>
          <b>Paid plan already running?</b>
          Then the new plan is queued: it starts on the day your current plan ends. The app shows this date before you pay. On a plan with more than one
          device, the extra devices also start on that day.
        </div>
        <div>
          <b>On a trial?</b>
          Your paid plan starts at once and replaces the trial. The days left on the trial are not carried over.
        </div>
      </div>
    ),
  },
  {
    id: "app",
    title: "In the Schemax app",
    body: <p>If you paid in the Home tab of the Schemax app, the app shows your new plan straight away. If it does not, sign in to the app again, or restart it, to see your plan.</p>,
  },
  {
    id: "receipt",
    title: "Your receipt",
    body: (
      <p>
        After a successful online payment, we email a payment receipt to the email address of your Schemax account. It shows your order ID, the plan, the
        amount paid and the dates of your plan. If you cannot find it, check your spam folder.
      </p>
    ),
  },
  {
    id: "not-active",
    title: "Paid, but your plan is not active?",
    body: (
      <>
        <ol>
          <li>Wait up to 10 minutes. Sometimes the bank takes a little time to confirm a payment.</li>
          <li>Restart the Schemax app, or sign in again.</li>
          <li>
            Still not active? <ReachUs waText={WA} mailSubject={SUBJECT} /> with your order ID (it is on your receipt). If you do not have it, send the
            email address of your Schemax account.
          </li>
        </ol>
        <p className="note">
          <strong>Please do not pay again for the same plan.</strong> We will start your plan or refund the full amount, as our{" "}
          <Link to="/refund-policy/">Refund and Cancellation Policy</Link> says.
        </p>
      </>
    ),
  },
  {
    id: "contact",
    title: "Contact us",
    body: (
      <p>
        Questions about delivery? <ReachUs number waText="Hi, I have a question about my plan delivery." mailSubject="Plan delivery" />. See also our{" "}
        <Link to="/contact/">Contact page</Link> and <Link to="/terms/">Terms and Conditions</Link>.
      </p>
    ),
  },
];

export default function Delivery() {
  return (
    <LegalPage
      path="/delivery-policy/"
      title="Shipping and Delivery Policy"
      updated="5 December 2026"
      lead="Our plans are digital: nothing is shipped. Here is how and when your plan reaches your account."
      intro={
        <p>
          {SITE.name} plans are a digital product. They give you access to our schematics and boardview files in the Schemax desktop app for Windows.
        </p>
      }
      glance={[
        { k: "Shipping", v: "None. Delivered online, free." },
        { k: "Paid online", v: "Plan added right after payment." },
        { k: "Activation key", v: "Plan added when you enter it." },
        { k: "Receipt", v: "Emailed with your order ID." },
      ]}
      sections={sections}
      waText={WA}
      mailSubject={SUBJECT}
    />
  );
}
