import type { Post } from "../types";

export default {
  slug: "open-xzz-pcb-boardview-file-on-windows",
  lang: "en",
  title: "How to open an XZZ .pcb boardview file on Windows",
  description:
    "Open an XZZ .pcb boardview on Windows 10 or 11: why double-clicking it fails, how to open boards from the Schemax library, and what to check if one won't load.",
  cluster: "files",
  pillar: true,
  date: "2026-12-17",
  cover: "board",
  tag: "XZZ .pcb files",
  answer:
    "Windows has no built-in program for XZZ .pcb boardview files, so double-clicking one does nothing useful. In Schemax, XZZ boards open from the app's cloud library: sign in, find the brand and model, and double-click the board file. It downloads and opens in its own tab, ready to search, flip and put next to the schematic.",
  sections: [
    {
      h: "What an XZZ .pcb file is",
      body: [
        {
          p: "A boardview file is a map of a real phone board. It holds the outline of every part, every pad (the metal spot where a pin is soldered) and the net each pad belongs to. A net is one electrical connection: all the pads joined together by copper. XZZ is one of the boardview formats used widely in mobile repair, and its files usually end in **.pcb**.",
        },
        {
          p: "The .pcb extension causes most of the confusion. Several PCB design programs also save files ending in .pcb, so Windows may offer the wrong program, or none at all. The data inside an XZZ file is encoded, so it is not a picture or a text file either. Notepad shows junk and a photo viewer refuses it. You need a boardview viewer that reads the XZZ format.",
        },
        { p: "Once an XZZ board opens, this is what you get:" },
        {
          ul: [
            "Part outlines and designators (names such as C1203 or U2001) on the top and bottom side of the board.",
            "Pads with their pin names and net names.",
            "On many boards, the expected diode-mode reading for each pin.",
            "On some boards, the copper lines on each layer and a photo of the real board.",
          ],
        },
        {
          p: "If these terms are new to you, read [mobile phone boardview explained](/blog/mobile-phone-boardview-explained/) first. It covers pads, nets, airwires and layers in plain words.",
        },
      ],
    },
    {
      h: "What you need before you start",
      body: [
        {
          ul: [
            "**A PC with Windows 10 (version 1809 or later) or Windows 11, 64-bit.** Older or 32-bit Windows is not supported.",
            "**Schemax Schematics installed.** Get it from the [download page](/download/) and follow [Schemax download and setup](/blog/schemax-download-and-setup/).",
            "**A Schemax account.** You create it inside the app, not on the website: verify your email with a 6-digit code or use Google, then choose a username, add your phone number and set a password.",
            "**An active plan.** Starter is ₹99 for 1 month and Pro is ₹999 for 1 year, with every feature in both. You pay inside the app by UPI or card, and neither plan renews by itself. See [pricing](/pricing/).",
            "**An internet connection**, to sign in and to open files from the library.",
          ],
        },
        { note: "The app is in English. Every button named in this guide uses the same words you will see on screen." },
      ],
    },
    {
      h: "Open an XZZ board in Schemax, step by step",
      body: [
        {
          ol: [
            "Open Schemax and sign in with your username and password, or with Google.",
            "Click **Library** on the tool rail on the left. The library is organised by brand, then by model.",
            "Open the brand folder, then the model folder. You can also type the model name in the library search box to go straight to it.",
            "Find the board file. XZZ boards end in .pcb. The schematic, when the library has one for that model, is a separate file.",
            "Double-click the board file. A download card shows the progress, and the board opens in its own tab.",
            "To open several files at once, select them and open them together. You can keep up to 10 boards and 10 schematics open at the same time.",
          ],
        },
        {
          p: "Each file opens from the library and is held in memory while you work, so switching between tabs is instant. There is no loose copy in a folder to keep track of, and no old copy to open by mistake next month.",
        },
        {
          note: "A .pcb file copied onto your PC from somewhere else does not open in Schemax. If you drop one on the window, the app tells you that boards and PDFs open from the library. Find the model in the library instead.",
        },
      ],
    },
    {
      h: "First checks once the board is open",
      body: [
        { p: "Before you pick up the meter, spend one minute making sure the board on screen is the board on your bench." },
        {
          ol: [
            "Click **Fit to view** so the whole board fits the window.",
            "Use **Switch board side** to flip between top and bottom. Most phone boards carry parts on both sides.",
            "Use **Rotate** until the board on screen faces the same way as the board in your hand. This avoids many mirror-image mistakes.",
            "Compare the board code. Read the code printed on the real board and check it against the file name and the text on the board view.",
            "Hover over a part to see its name, pin and net. Click a pin and its whole net lights up across the board. **Previous pin on net** and **Next pin on net** walk you from pin to pin.",
            "Type a net or part name in the **Search nets & parts** box to find it on the board.",
          ],
        },
        {
          p: "If the board code does not match, stop and look in the library for the revision that does. Two boards sold under the same model name can have different parts, different net names and different positions. A wrong revision gives wrong answers that look right.",
        },
        {
          p: "Some boards carry extra information. On boards that include readings, **Diode** shows the expected diode-mode reading on each pin. **Airwires** draws every connection of a selected net. **Layers** shows the copper lines on boards that include them, and a **Photo** button appears when the board comes with a photo of the real board.",
        },
      ],
    },
    {
      h: "Put the schematic next to the board",
      body: [
        { p: "A boardview tells you where things are. A schematic tells you how they connect. Most repairs need both." },
        {
          ol: [
            "Open the model's schematic from the library as well.",
            "Click **Layout** in the tab row and choose **PDF + PCB**. The schematic and the board now sit side by side.",
            "Double-click a net or part name in the schematic. The board highlights it and zooms to it. It works the other way too: double-click a pin on the board and the schematic finds that net.",
            "If nothing is found, the two files may not use identical names. Right-click and use **Find Net** or **Find Component** with a shorter name.",
          ],
        },
        {
          p: "The full method is in [schematic to board cross-search](/blog/schematic-to-board-cross-search/). To get more out of the schematic side, read [how to read a mobile phone schematic](/blog/how-to-read-a-mobile-phone-schematic/).",
        },
      ],
    },
    {
      h: "When the board won't open",
      body: [
        {
          table: {
            head: ["What you see", "What to do"],
            rows: [
              ["Windows opens the .pcb file in another program, or nothing happens", "Windows does not know the XZZ format. Open the board from the Schemax library instead of from File Explorer."],
              ["Schemax won't start on Windows 11", "Smart App Control may be blocking it. Open Windows Security → App & browser control → Smart App Control settings, turn it off, then restart the PC."],
              ["Sign-in works, but files won't download", "Downloads come from a different server than sign-in, and a firewall, antivirus or proxy may block it. Open Help and run **Check my connection**."],
              ["The tab opens but the board does not load", "The download may have been cut short. Close the tab and open the file again from the library."],
              ["The app says the tab limit is reached", "You can have 10 boards and 10 schematics open. Close one, then try again."],
              ["Your model is not in the library", "Use **Request a file** on the Home tab. If a file looks wrong, use **Report an issue**."],
              ["Sign-in is refused on a new PC", "Your licence is tied to your old PC. On the sign-in screen, type your username and password and press **HWID Reset**, then sign in. You can do this 3 times a month."],
            ],
          },
        },
        {
          p: "Still stuck? Help in the app has a placement guide that shows where every button lives, and the [FAQ](/faq/) covers the common setup questions.",
        },
      ],
    },
  ],
  mistakes: [
    "Renaming a .pcb file or changing its extension to make it open. The data inside stays XZZ data, and renaming only confuses Windows further.",
    "Trusting a board without checking the board code. A different revision can move parts and change net names.",
    "Looking for a part on one side only. Flip the board with Switch board side before you decide a part is missing.",
    "Blaming the file when the network is the problem. If sign-in works but downloads fail, run Check my connection first.",
  ],
  faq: [
    {
      q: "Can I open an XZZ .pcb file without installing anything?",
      a: "No. Windows has no built-in viewer for XZZ boardview files. You need a boardview program, and in Schemax the boards open from its cloud library.",
    },
    {
      q: "Can Schemax open a .pcb file that is already on my PC?",
      a: "No. Schemax opens XZZ .pcb boards from its own library. If the model you need is missing, use Request a file on the Home tab.",
    },
    {
      q: "Is an XZZ .pcb file the same as a PCB design file?",
      a: "No. The extension is the same, but an XZZ boardview is a repair map: parts, pads, nets and sometimes readings. It is not a file for designing or making boards.",
    },
    {
      q: "Which board formats does Schemax open?",
      a: "XZZ .pcb boards and SSX boards, both from the Schemax cloud library.",
    },
    {
      q: "Does Schemax run on Windows 7 or 32-bit Windows?",
      a: "No. It needs Windows 10 (version 1809 or later) or Windows 11, 64-bit.",
    },
  ],
} satisfies Post;
