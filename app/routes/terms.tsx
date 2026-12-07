import type { Route } from "./+types/terms";
import { Link } from "react-router";
import { LegalPage, mailHref, waHref } from "~/components/LegalPage";
import { SITE, seo } from "~/lib/site";

export const meta: Route.MetaFunction = () =>
  seo({
    title: "Terms and Conditions",
    description: "The terms and conditions governing your use of Schemax Schematics: schematics and boardview files for board-level repair.",
    path: "/terms",
  });

const sections = [
  {
    id: "use",
    title: "Use of Services",
    body: (
      <>
        <p>By using our services, you agree to:</p>
        <ul>
          <li>Provide accurate and complete information during registration</li>
          <li>Maintain the security of your account credentials</li>
          <li>Use the services only for lawful purposes</li>
          <li>Not engage in any activity that disrupts or interferes with our services</li>
          <li>Comply with all applicable laws and regulations</li>
        </ul>
      </>
    ),
  },
  {
    id: "ip",
    title: "Intellectual Property",
    body: (
      <>
        <p>
          All content, materials, and resources available on our Website, including but not limited to text, graphics, logos, images, software, and
          documentation, are the property of {SITE.name} and are protected by intellectual property laws.
        </p>
        <p>You may not reproduce, distribute, modify, or create derivative works without our express written permission.</p>
      </>
    ),
  },
  {
    id: "accounts",
    title: "User Accounts",
    body: (
      <>
        <p>When creating an account with us:</p>
        <ul>
          <li>You are responsible for maintaining the confidentiality of your account</li>
          <li>You are responsible for all activities that occur under your account</li>
          <li>You must notify us immediately of any unauthorized use</li>
          <li>We reserve the right to suspend or terminate accounts that violate these Terms</li>
        </ul>
      </>
    ),
  },
  {
    id: "payments",
    title: "Plans and Payments",
    body: (
      <ul>
        <li>A plan gives your Schemax account access to our library in the Schemax desktop app, for the time and the number of devices shown before you pay.</li>
        <li>The amount shown before you pay, in Indian rupees (INR), is the full amount.</li>
        <li>
          Online payments are processed by Razorpay. We never see or store your card number, CVV, UPI PIN or bank password. The payment details we keep are
          listed in our <Link to="/privacy-policy/">Privacy Policy</Link>.
        </li>
        <li>A plan is a one-time payment. It does not renew by itself, and we never charge you again unless you buy a new plan.</li>
        <li>
          Your plan is delivered online, to your account. Nothing is shipped. See our <Link to="/delivery-policy/">Shipping and Delivery Policy</Link>.
        </li>
      </ul>
    ),
  },
  {
    id: "licence",
    title: "Your Licence",
    body: (
      <ul>
        <li>
          A plan is a licence for one Schemax account: the account that paid for it online, or the account that entered its activation key. You may not
          share it, sell it or move it to another account.
        </li>
        <li>You can use the plan on the number of devices (computers) it includes.</li>
        <li>
          If you buy a plan while your paid plan is still running, the new plan is queued. It starts on the day your current plan ends. On a plan with more
          than one device, the extra devices start with the queued plan.
        </li>
        <li>You can have one queued plan at a time. A queued plan is already paid for, so the refund rules below apply to it too.</li>
      </ul>
    ),
  },
  {
    id: "refunds",
    title: "Refunds and Cancellation",
    body: (
      <p>
        Payments are not refunded, except for errors: a duplicate payment for the same plan, or a paid plan that could not be activated. You can cancel an
        order before you pay, but not after the plan is on your account. Full details are in our{" "}
        <Link to="/refund-policy/">Refund and Cancellation Policy</Link>.
      </p>
    ),
  },
  {
    id: "availability",
    title: "Service Availability",
    body: (
      <p>
        We strive to provide uninterrupted access to our services. However, we do not guarantee that our Website will be available at all times. We may
        suspend, withdraw, or restrict access to our services for maintenance, updates, or other reasons without prior notice.
      </p>
    ),
  },
  {
    id: "liability",
    title: "Limitation of Liability",
    body: (
      <p>
        To the fullest extent permitted by law, {SITE.name} shall not be liable for any indirect, incidental, special, consequential, or punitive damages
        arising from your use of our services or Website.
      </p>
    ),
  },
  {
    id: "privacy",
    title: "Privacy",
    body: (
      <p>
        Your use of our Website is also governed by our <Link to="/privacy-policy/">Privacy Policy</Link>. Please review our Privacy Policy to understand
        how we collect, use, and protect your information.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Modifications to Terms",
    body: (
      <p>
        We reserve the right to modify these Terms at any time. Changes will be effective immediately upon posting on this page. Your continued use of the
        Website after changes are posted constitutes your acceptance of the modified Terms.
      </p>
    ),
  },
  {
    id: "termination",
    title: "Termination",
    body: <p>We may terminate or suspend your access to our services immediately, without prior notice, for any reason, including if you breach these Terms.</p>,
  },
  {
    id: "contact",
    title: "Contact Us",
    body: (
      <>
        <p>If you have any questions about these Terms and Conditions, please contact us at:</p>
        <div className="cases">
          <div>
            <b>WhatsApp</b>
            <a href={waHref("Hi, I have a question about the Terms.")} target="_blank" rel="noopener">{SITE.whatsappLabel}</a>
          </div>
          {SITE.email && (
            <div>
              <b>Email</b>
              <a href={mailHref("Terms and Conditions")} className="break-all">{SITE.email}</a>
            </div>
          )}
          {SITE.address && (
            <div>
              <b>Address</b>
              {SITE.address}
            </div>
          )}
        </div>
        <p>All the ways to reach us are on our <Link to="/contact/">Contact page</Link>.</p>
      </>
    ),
  },
];

export default function Terms() {
  return (
    <LegalPage
      path="/terms/"
      title="Terms and Conditions"
      updated="5 December 2026"
      lead="The rules for using the Schemax Schematics website, the Schemax desktop app and our plans."
      intro={
        <>
          <p className="!text-ink">Welcome to {SITE.name}.</p>
          <p>
            These Terms and Conditions ("Terms") govern your use of the {SITE.name} website <a href={SITE.url}>{SITE.name}</a> ("Website") and the
            services provided by {SITE.name}.
          </p>
          <p>By accessing or using our Website, you agree to be bound by these Terms. If you do not agree with any part of these Terms, please do not use our Website.</p>
        </>
      }
      glance={[
        { k: "Licence", v: "One Schemax account. Not shareable." },
        { k: "Price", v: "Full amount in INR, shown before you pay." },
        { k: "Renewal", v: "One-time payment. Never auto-renews." },
        { k: "Delivery", v: "Online, to your account." },
      ]}
      sections={sections}
      waText="Hi, I have a question about the Terms."
      mailSubject="Terms and Conditions"
    />
  );
}
