export const FAQ = [
  {
    q: "What is Schemax Schematics?",
    a: "A Windows app for board-level repair of mobile phones. It opens schematics and boardviews from a cloud library, side by side, with diode readings and a UART Terminal.",
  },
  {
    q: "How do I find a schematic net on the board?",
    a: "Open both files side by side. Double-click a net or part name in one view and the other highlights it and zooms to it. You can also search for it, or right-click for Find Net and Find Component.",
  },
  {
    q: "How much does it cost?",
    a: "There are two plans with the same features: Starter is ₹99 for 1 month and Pro is ₹999 for 1 year. Buy inside the app from the Home tab with UPI or card, or ask us on WhatsApp.",
  },
  {
    q: "How do I create an account?",
    a: "Inside the Schemax app, not on this website. Open the app and press Register on the sign-in screen: verify your email with a 6-digit code (or sign up with Google), then choose a username, add your phone number and set a password. After that, sign in with your username or email and password, or with Google.",
  },
  {
    q: "I changed my PC. How do I move my licence?",
    a: "A licence is tied to the PC it was activated on. On the new PC, open Schemax, type your username and password on the sign-in screen and press HWID Reset. Then sign in. You can do an HWID Reset 3 times a month.",
  },
  {
    q: "The app won't start on Windows 11.",
    a: "Smart App Control is blocking it. Open Windows Security → App & Browser Control → Smart App Control settings → Off, then restart the PC.",
  },
  {
    q: "Where can I learn how to use it?",
    a: "Our YouTube channel shows real repairs step by step, and Help in the app has the placement guide and a connection check.",
  },
];

export const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};
