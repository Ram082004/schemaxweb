import type { Post } from "../types";

export default {
  slug: "why-pdf-schematics-go-out-of-date",
  lang: "en",
  title: "Why PDF schematics go out of date, and what a cloud library changes",
  seoTitle: "Why PDF schematics go out of date",
  description:
    "Saved PDF schematics fall behind new board revisions and fixes. See why copies on a shop PC go stale, and what changes when files open from a cloud library.",
  cluster: "files",
  date: "2027-01-29",
  cover: "layers",
  tag: "Stale PDFs",
  answer:
    "A PDF schematic is a snapshot of one board revision on the day it was made, and a copy saved on a PC never changes after that. Phones get new board revisions and files get corrected, so old copies drift away from the board on your bench. A cloud library keeps the files in one place and opens the library's copy each time, instead of an old one from a folder.",
  sections: [
    {
      h: "A schematic describes one board revision",
      body: [
        {
          p: "Phone makers change boards during a model's life. A later batch can carry a new board code, a second-source chip (a part from another supplier that does the same job), moved parts or changed values. Versions for different regions or memory sizes can differ too.",
        },
        {
          p: "The schematic made for the first board does not change when that happens. If your board is a later revision, some designators, values and even net names on the old PDF will not match what you see under the microscope. Everything still looks right on screen, which is what makes it dangerous.",
        },
        {
          note: "Before you trust a net name, compare the board code printed on the board with the revision in the schematic's title block.",
        },
      ],
    },
    {
      h: "How copies go stale on a shop PC",
      body: [
        { p: "Most technicians collect schematics over years. Along the way, the copies pick up problems:" },
        {
          ul: [
            "**No version in the file name.** After a few forwards, a file called \"schematic\" or \"final (2)\" tells you nothing about which board it covers.",
            "**Fixes never reach old copies.** When a mistake in a file is corrected, every copy already saved keeps the mistake.",
            "**Missing or mixed pages.** Files get split, cut down or joined with another model's pages along the way.",
            "**Scanned pages.** Some copies are pictures of pages, so text search finds nothing and you are back to scrolling.",
            "**Two folders, two answers.** The schematic and the boardview come from different places and do not use the same names.",
          ],
        },
        {
          p: "None of this is the PDF format's fault. The problem is the loose copy. Once a file leaves its source, nobody keeps it in step with the board or with later fixes.",
        },
      ],
    },
    {
      h: "What changes with a cloud library",
      body: [
        { p: "Schemax schematics are PDFs too. The difference is where the file lives and how you open it." },
        {
          ul: [
            "**One place.** Files sit in the Schemax cloud library, organised by brand and model. You search the library, not your downloads folder.",
            "**The library's copy each time.** A file downloads when you open it and is held in memory while you work. There is no loose copy on the PC to open by mistake months later: each time, you open the file that is in the library now.",
            "**Search that finds every hit.** Type a net or part name and every hit is highlighted. The occurrences panel lists each hit, so you can jump between pages.",
            "**Schematic and board together.** Layout → PDF + PCB puts the two side by side. Double-click a name in one view and the other highlights it.",
            "**A way to report problems.** The Home tab has Request a file and Report an issue, so a missing model or a wrong page reaches the people who look after the library.",
          ],
        },
      ],
    },
    {
      h: "What a library cannot do for you",
      body: [
        { p: "A library can keep files current. It cannot see the board on your bench. You still need to:" },
        {
          ol: [
            "Read the board code on the board in your hand.",
            "Pick the file that matches it, when the model has more than one.",
            "Check a few designators near the fault area on both the schematic and the board before you start measuring.",
          ],
        },
        {
          p: "If the schematic and the boardview do not use identical names, cross-search can come up empty. Right-click and try Find Net or Find Component with a shorter name. The full method is in [schematic to board cross-search](/blog/schematic-to-board-cross-search/).",
        },
      ],
    },
    {
      h: "A simple routine for every job",
      body: [
        {
          ol: [
            "Open the model from the library, not from a saved folder.",
            "Match the board code on the board with the file.",
            "Read the schematic's index page and jump to the block you need. If you are new to this, start with [how to read a mobile phone schematic](/blog/how-to-read-a-mobile-phone-schematic/).",
            "Put the schematic and the board side by side and work from net names.",
            "If something in a file looks wrong, use Report an issue on the Home tab so it gets checked.",
          ],
        },
        {
          p: "Choosing between tools for this? See [mobile schematic software in India compared](/blog/mobile-schematic-software-india-compared/).",
        },
      ],
    },
  ],
  mistakes: [
    "Opening an old copy from a folder out of habit, when the library has the model.",
    "Assuming the same model name means the same board. Check the board code every time.",
    "Giving up on a net because search finds nothing in a scanned copy. The text may simply not be searchable.",
    "Working around a wrong page quietly instead of reporting it, so the next technician hits the same problem.",
  ],
  faq: [
    {
      q: "Are Schemax schematics PDF files?",
      a: "Yes. They open in the app's schematic viewer, from the cloud library.",
    },
    {
      q: "Do I need internet to open a schematic?",
      a: "Yes. You need a connection to sign in and to open files from the library.",
    },
    {
      q: "What if my model is not in the library?",
      a: "Use Request a file on the Home tab and give the model and the board code.",
    },
    {
      q: "Is an old schematic useless?",
      a: "Not always. Much of a board often stays the same between revisions. Use it with care and confirm every part and net near the fault on the real board.",
    },
  ],
} satisfies Post;
