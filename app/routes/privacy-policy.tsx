import type { Route } from "./+types/privacy-policy";
import { Link } from "react-router";
import { LegalPage, ReachUs } from "~/components/LegalPage";
import { SITE, seo } from "~/lib/site";

export const meta: Route.MetaFunction = () =>
  seo({
    title: "Privacy Policy",
    description: "How Schemax Schematics collects, uses and protects your personal information, and the choices you have over your data.",
    path: "/privacy-policy",
  });

const sections = [
  {
    id: "collect",
    title: "Information We Collect",
    body: (
      <>
        <p>We may collect the following types of information:</p>
        <h3>Personal Information</h3>
        <p>You may voluntarily provide personal information such as:</p>
        <ul>
          <li>Name</li>
          <li>Email address</li>
          <li>Phone number</li>
          <li>Any other information submitted through the registration form in the Schemax app, or through inquiries</li>
        </ul>
      </>
    ),
  },
  {
    id: "payment",
    title: "Payment Information",
    body: (
      <>
        <p>
          When you buy a plan online, you pay in the Razorpay payment window. Razorpay processes your card, UPI, net banking or wallet details. These details
          go to Razorpay, not to us: <strong>we never see or store your card number, CVV, UPI PIN or bank password.</strong>
        </p>
        <p>For each order, we keep:</p>
        <ul>
          <li>the order ID, the plan, the amount and the payment status</li>
          <li>the receipt number and date</li>
          <li>the username, email address and phone number of your Schemax account</li>
          <li>the payment details Razorpay sends us, such as the payment ID, the payment method (for example UPI or card), bank reference numbers and the bank or wallet name</li>
        </ul>
      </>
    ),
  },
  {
    id: "use",
    title: "How We Use Your Information",
    body: (
      <>
        <p>We use the collected information for purposes such as:</p>
        <ul>
          <li>Providing and maintaining our Website and services</li>
          <li>Responding to your inquiries and requests</li>
          <li>Improving website functionality and user experience</li>
          <li>Sending updates, notifications, or service-related communications</li>
          <li>Analyzing usage trends and website performance</li>
          <li>Preventing fraud and ensuring security</li>
          <li>Processing payments, activating your plan, sending receipts and handling refunds</li>
          <li>Keeping the tax and accounting records the law requires</li>
        </ul>
        <p className="note"><strong>We do not sell or rent your personal information to third parties.</strong></p>
      </>
    ),
  },
  {
    id: "receipts",
    title: "Payment Receipts and Records",
    body: (
      <ul>
        <li>After a successful online payment, we email a payment receipt to the email address of your Schemax account. If a payment is refunded, we email you about the refund too.</li>
        <li>
          We share payment details only with Razorpay (to process the payment), our hosting and email providers (to keep your order records and send
          receipts), and our accountant and the tax authorities (for tax).
        </li>
        <li>We keep payment records for at least 6 years, because tax and accounting laws require it. They are kept even if your account is closed.</li>
      </ul>
    ),
  },
  {
    id: "cookies",
    title: "Cookies and Tracking Technologies",
    body: (
      <>
        <p>Our Website may use cookies and similar tracking technologies to enhance your browsing experience. Cookies help us:</p>
        <ul>
          <li>Remember user preferences</li>
          <li>Analyze traffic and usage patterns</li>
          <li>Improve website performance</li>
        </ul>
        <p>Today, our Website only saves your light or dark theme choice in your browser. It does not use advertising cookies.</p>
        <p>You can choose to disable cookies through your browser settings. However, disabling cookies may affect some features of the Website.</p>
        <p>The Razorpay payment window may also use its own cookies to process your payment safely.</p>
      </>
    ),
  },
  {
    id: "contact",
    title: "Contact Us",
    body: (
      <>
        <p>If you have any questions about this Privacy Policy, please contact us: <ReachUs number mailSubject="Privacy question" />.</p>
        <p>All the ways to reach us are on our <Link to="/contact/">Contact page</Link>.</p>
      </>
    ),
  },
];

export default function Privacy() {
  return (
    <LegalPage
      path="/privacy-policy/"
      title="Privacy Policy"
      updated="5 December 2026"
      lead="How we collect, use and protect your personal information, and the choices you have over your data."
      intro={
        <>
          <p className="!text-ink">Welcome to {SITE.name}.</p>
          <p>
            Your privacy is important to us, and we are committed to protecting the personal information you share with us. This Privacy Policy explains how
            we collect, use, disclose, and safeguard your information when you visit our website <a href={SITE.url}>{SITE.name}</a> ("Website").
          </p>
          <p>By accessing or using our Website, you agree to the terms of this Privacy Policy.</p>
        </>
      }
      glance={[
        { k: "Card & UPI", v: "Handled by Razorpay. We never see them." },
        { k: "Selling data", v: "Never. We don't sell or rent it." },
        { k: "Receipts", v: "Emailed to your Schemax account." },
        { k: "Records kept", v: "At least 6 years, for tax law." },
      ]}
      sections={sections}
      waText="Hi, I have a question about my data."
      mailSubject="Privacy question"
    />
  );
}
