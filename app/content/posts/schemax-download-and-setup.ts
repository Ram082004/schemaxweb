import type { Post } from "../types";

export default {
  slug: "schemax-download-and-setup",
  lang: "en",
  title: "Schemax download and setup: system requirements, account in the app, UPI payment",
  seoTitle: "Schemax download and setup: requirements, account, UPI",
  description:
    "Set up Schemax on Windows 10 or 11: check the system requirements and SHA256, create your account inside the app, pay by UPI or card, and use HWID Reset.",
  cluster: "use",
  pillar: true,
  date: "2026-12-06",
  cover: "key",
  tag: "Setup guide",
  answer:
    "Schemax needs 64-bit Windows 10 (version 1809 or later) or 64-bit Windows 11, at least 4 GB of RAM and an internet connection. Download the installer from the Schemax download page, check its SHA256, install it, and create your account inside the app with an email code or Google. Then pick Starter (₹99 for 1 month) or Pro (₹999 for 1 year) and pay by UPI or card in the app's secure payment window.",
  sections: [
    {
      h: "Check that your PC meets the system requirements",
      body: [
        {
          p: "Schemax is a Windows desktop app. It opens schematics and boardviews side by side. A **boardview** is a file of the board layout that shows every part, pad and net on the motherboard. Two views at once need a little more than a basic office PC, so check these points before you download anything.",
        },
        {
          table: {
            head: ["Item", "Minimum", "Recommended"],
            rows: [
              ["Windows", "Windows 10 (version 1809 or later) or Windows 11, 64-bit only", "Same"],
              ["Processor", "Intel Core i3 or AMD equivalent, 2.0 GHz or faster", "Intel Core i5/i7 or AMD Ryzen 5/7, 3.0 GHz or faster"],
              ["RAM", "4 GB (8 GB is better)", "16 GB or more"],
              ["Disk space", "500 MB for the app, plus space for the files you open", "An SSD for faster loading"],
              ["Graphics", "DirectX 11 compatible card, 1280 × 720 screen", "Dedicated card with 2 GB VRAM, 1920 × 1080 or higher"],
              ["Internet", "Needed for sign-in, the cloud library and updates", "Broadband, 10 Mbps or faster"],
            ],
          },
        },
        {
          p: "Two Windows parts must also be present. **Microsoft Edge WebView2 Runtime** (the part that shows web pages inside desktop apps) is installed for you if it is missing. **.NET Framework 4.8 or later** is already on most Windows 10 and 11 PCs. A bigger screen also helps: the requirements suggest 24 inches or more, because you will often keep a schematic and a board open together.",
        },
        { h3: "How to check your Windows version" },
        {
          p: "Open Settings, go to System, then About. Under Device specifications, System type must say **64-bit operating system**. Under Windows specifications you will see the edition and version. Any Windows 10 version from 1809 onward works, including the later ones named 20H2, 21H2 and 22H2. A 32-bit Windows cannot run Schemax.",
        },
      ],
    },
    {
      h: "Download the installer and check its SHA256",
      body: [
        {
          p: "Download Schemax only from the [Schemax download page](/download/). That page lists the current version, its release date and the installer's SHA256. If the download is not live yet when you read this, the page says so. Wait for it there. Do not use installers passed around in WhatsApp groups, file-sharing links or “free download” videos, because you cannot know what was added to them.",
        },
        {
          p: "A **SHA256** is a 64-character fingerprint of a file. If even one byte of the file changes, the fingerprint changes completely. So when the fingerprint you calculate matches the one on the download page, you have exactly the file Schemax published.",
        },
        { h3: "Check it in Command Prompt" },
        {
          ol: [
            "Open the Start menu, type Command Prompt and open it.",
            "Go to your Downloads folder with this command: **cd %USERPROFILE%\\Downloads**",
            "Run this command, with the real file name of the installer in place of the words in brackets: **certutil -hashfile <installer file name> SHA256**",
            "Windows prints a long line of letters and numbers. Compare it with the SHA256 on the download page.",
          ],
        },
        { h3: "Or check it in PowerShell" },
        {
          p: "Open Windows PowerShell from the Start menu, go to the Downloads folder in the same way, and run **Get-FileHash .\\<installer file name> -Algorithm SHA256**. The Hash column shows the fingerprint.",
        },
        {
          note: "Capital and small letters do not matter in a SHA256, but every character must match. If even one character is different, delete the file and download it again from the download page. If it still does not match, contact Schemax support before you run it.",
        },
      ],
    },
    {
      h: "Install Schemax and let it through Windows",
      body: [
        {
          ol: [
            "Run the installer. Windows asks for administrator permission; choose Yes. You need an administrator account on the PC.",
            "Follow the installer's screens. The suggested install folder is fine for most PCs.",
            "Let the installer finish. If WebView2 is missing, it is added during setup.",
            "Open Schemax from the Start menu.",
          ],
        },
        { p: "Three Windows settings can get in the way:" },
        {
          ul: [
            "**Antivirus.** Some antivirus programs stop new apps they have not seen before. If your SHA256 matched, allow Schemax in your antivirus instead of switching your protection off.",
            "**Firewall.** Schemax needs network access for sign-in, the cloud library and updates. If Windows Firewall asks, allow it.",
            "**Smart App Control (Windows 11 only).** The Schemax requirements note says it must be turned off. The setting is in Windows Security, under App & browser control, then Smart App Control settings, and the PC needs a restart after the change. Read the current advice on the [download page](/download/) before you change any security setting.",
          ],
        },
      ],
    },
    {
      h: "Create your account inside the app",
      body: [
        {
          p: "There is no sign-up form on the website. You create your Schemax account inside the desktop app, and you sign in there too. On the sign-in screen, press **Register**. Sign-up has two steps.",
        },
        { h3: "Step 1: verify your email, or use Google" },
        {
          ul: [
            "**With email:** type your email address and press **Send OTP**. Schemax emails you a 6-digit code (an OTP, or one-time password). Type the code and press **Verify code**. If it does not arrive in a few minutes, check your spam folder, then press **Resend code**.",
            "**With Google:** press **Sign up with Google** and choose your Google account in the browser. No email code is needed.",
          ],
        },
        { h3: "Step 2: complete your profile" },
        {
          ol: [
            "**Username.** This is the name you sign in with. Pick one you will remember, because you will type it again on a new PC.",
            "**Country and phone number.** Choose India (or your country) and type your mobile number. It is used for support and account recovery.",
            "**Password.** At least 8 characters, with a capital letter, a small letter, a number and a symbol. Type it twice.",
            "Press **Create account**. The app takes you back to the sign-in screen, ready to sign in.",
          ],
        },
        {
          p: "To sign in, type your username and password and press **Sign In**. If you signed up with Google, press **Sign in with Google** instead. On your own PC, tick **Remember me**; with **Auto Login** also ticked, the app signs you in by itself the next time it opens. If you forget your password, **Forgot password?** emails you a 6-digit reset code.",
        },
      ],
    },
    {
      h: "Pick Starter or Pro and pay by UPI or card",
      body: [
        {
          p: "Schemax has two plans. Both include every feature: the cloud library, the schematic and board viewers, cross-search and the tools. Only the length is different.",
        },
        {
          table: {
            head: ["Plan", "Price", "Length", "Good for"],
            rows: [
              ["Starter", "₹99", "1 month", "Using Schemax on your own jobs for a month, or a short busy spell"],
              ["Pro", "₹999", "1 year", "Daily bench work through the year"],
            ],
          },
        },
        {
          p: "To buy, open the **Home** tab, pick a plan and pay in the secure payment window that opens inside the app. You can pay by **UPI** or by **card**. Your plan updates by itself a short time after the payment goes through.",
        },
        {
          p: "Both plans are **one-time payments**. Nothing renews by itself and no money is taken later. To see how many days are left, click your name at the bottom of the library to open your account card. When you want another month or year, use **Renew plan** there. The [pricing page](/pricing/) always shows the current plans.",
        },
        { h3: "If you have an activation key" },
        {
          p: "If you received an activation key, open the Home tab and use **Activation Key** to enter it. If your current plan still has days left, the app tells you that the new key is waiting to start.",
        },
      ],
    },
    {
      h: "Open your first board, and move to a new PC with HWID Reset",
      body: [
        { h3: "Your first file" },
        {
          p: "After you sign in, open **Library** on the left tool rail. Files are sorted by brand, then by model. Use the search button at the top of the library to find a model quickly, and double-click a file to open it. Open the schematic and the board file of the same model and they sit side by side. Double-click a net or a part in one, and Schemax finds it in the other.",
        },
        {
          p: "Our guides on [schematic-to-board cross-search](/blog/schematic-to-board-cross-search/) and [opening an XZZ .pcb boardview file](/blog/open-xzz-pcb-boardview-file-on-windows/) walk through this step by step. New to schematics? Start with [how to read a mobile phone schematic](/blog/how-to-read-a-mobile-phone-schematic/).",
        },
        { h3: "Moving to a new PC" },
        {
          p: "Your licence works on one PC at a time. **HWID** means hardware ID, the identity Schemax uses for your PC. When you change PCs, install Schemax on the new one, then:",
        },
        {
          ol: [
            "On the new PC's sign-in screen, type your username and password.",
            "Press **HWID Reset**.",
            "When the app asks which account to reset, choose **Use these credentials**. The reset releases your account from the old PC and moves the licence to this one.",
            "Sign in as usual.",
          ],
        },
        {
          p: "If you signed up with Google, there is no password to type: press **HWID Reset** and choose **Continue with Google**. You can use HWID Reset **3 times a month**, so keep it for real changes, such as a new or replaced computer.",
        },
      ],
    },
  ],
  mistakes: [
    "Downloading the installer from a WhatsApp forward or a “free download” video instead of the Schemax download page, and never checking the SHA256.",
    "Looking for a sign-up form on the website. Accounts are created only inside the desktop app, with Register on the sign-in screen.",
    "Signing up with Google and later trying to sign in with a username and password. A Google account signs in with the Sign in with Google button.",
    "Using up HWID Resets by moving back and forth between two PCs. You get 3 a month, so plan the move once.",
    "Waiting for the plan to renew itself. Starter and Pro are one-time payments; renew from your account card when the days run out.",
  ],
  faq: [
    {
      q: "Is Schemax available for Mac or Android?",
      a: "No. Schemax is a Windows desktop app. It needs 64-bit Windows 10 (version 1809 or later) or 64-bit Windows 11.",
    },
    {
      q: "Do Starter and Pro have different features?",
      a: "No. Both include every feature. Starter is ₹99 for 1 month and Pro is ₹999 for 1 year; only the length differs.",
    },
    {
      q: "Can I pay without UPI?",
      a: "Yes. The secure payment window inside the app also takes cards.",
    },
    {
      q: "Will my plan renew and take money automatically?",
      a: "No. Both plans are one-time payments that never renew by themselves.",
    },
    {
      q: "Can I use my account on a second PC?",
      a: "Your licence works on one PC at a time. To move it, type your username and password on the new PC's sign-in screen and press HWID Reset. You can do this 3 times a month.",
    },
  ],
} satisfies Post;
