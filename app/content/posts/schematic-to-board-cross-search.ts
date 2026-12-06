import type { Post } from "../types";

export default {
  slug: "schematic-to-board-cross-search",
  lang: "en",
  title: "From schematic to board in one search: cross-search in practice",
  seoTitle: "Schematic to board in one search: cross-search guide",
  description:
    "Open a schematic and its boardview side by side in Schemax, double-click a net or part to find it in the other view, and fix searches that come back empty.",
  cluster: "diagnose",
  date: "2026-12-26",
  cover: "board",
  tag: "Cross-search",
  answer:
    "Open the schematic and the board side by side with Layout → PDF + PCB. Double-click a net or part name in one view, and the other view finds it and lights it up; right-click when you want to choose Find Net or Find Component yourself. If nothing is found, the two files name it differently, so check the board version or search a part on the same line.",
  sections: [
    {
      h: "What cross-search does",
      body: [
        {
          p: "A **schematic** shows how parts connect, page by page. A **boardview** shows where each part sits on the real board. **Cross-search** links the two: you pick a name in one view, and the other view jumps to it.",
        },
        {
          p: "Names do the work. Each part has a **reference designator**, such as C1205 or U3300 (example names), and the same name appears in both files. Each **net**, a named connection such as a power rail or a data line, also has a name. Cross-search looks for that name in the other file.",
        },
        {
          p: "Without it, you read a name in the PDF, type it into the board search, and repeat for every part. With it, one double-click does the job. If boardviews are new to you, read [mobile phone boardview explained](/blog/mobile-phone-boardview-explained/) first.",
        },
      ],
    },
    {
      h: "Open the schematic and the board side by side",
      body: [
        {
          ol: [
            "Open the schematic and the board for the same model from the library. Each opens in its own tab: schematics in the PDF row, boards in the PCB row.",
            "Click **Layout** in the tab bar. The View layout card opens.",
            "Pick **PDF + PCB** (schematic and its board). The two files now sit next to each other.",
            "To put the board on the other side, open Layout again and click **Swap PDF and PCB sides**.",
          ],
        },
        {
          p: "Cross-search sends the name to the selected tab in the other row. If you have several boards open, select the right one first. If no tab is selected in the other row, Schemax asks you to select one.",
        },
        {
          p: "Cross-search also works between tabs that are not side by side: when it finds a match, Schemax switches to that tab. Side by side is easier, though, because you see both views at once.",
        },
      ],
    },
    {
      h: "From schematic to board",
      body: [
        {
          p: "Find the part or net in the schematic first. Type it in the search field: every hit is highlighted, and the occurrences panel lists each hit with its page. Turn **Whole word** on when a short name also appears inside longer names.",
        },
        {
          ol: [
            "**Double-click** the part or net name on the schematic page.",
            "Schemax looks for that name on the board, first as a part and then as a net.",
            "On a match, the board moves to it. A part gets selected; a net lights up with all its pins.",
            "If the board has no such name, a short message says no matches were found in the PCB.",
          ],
        },
        {
          p: "For more control, select the text and **right-click**. The menu offers **Find Component** and **Find Net** for the selected name, **Copy**, and **Paste & find**, which searches the board for a name you copied earlier.",
        },
      ],
    },
    {
      h: "From board to schematic",
      body: [
        { p: "It works the other way too:" },
        {
          ul: [
            "**Double-click a pin**: Schemax searches the schematic for that pin's net name. A schematic shows net names, not pad positions, so the net is the useful search.",
            "**Double-click a part body**: Schemax searches the schematic for the part name.",
            "**Right-click a pin**: choose **Find Net** or **Find Component**.",
          ],
        },
        {
          p: "In the schematic, every hit is highlighted. A rail can appear on many pages, so open the occurrences panel and work through the list. Each hit shows its page; click one to go there.",
        },
        {
          p: "Back on the board, click a pin to light its whole net, and open the pin info panel. Its **NET CONNECTIONS** table lists every part and pin on the net. **Previous pin on net** and **Next pin on net** take you to each one in turn.",
        },
      ],
    },
    {
      h: "A practical loop: from a suspect line to a test point",
      body: [
        {
          p: "Here is how cross-search fits into a real diagnosis. The example is generic and works on any board that has both a schematic and a boardview.",
        },
        {
          ol: [
            "In the schematic, find the line you suspect, for example the supply rail of a sensor.",
            "Double-click its name. The board lights up the whole net.",
            "Look for an easy place to measure: a capacitor near the board edge, or a test point outside a metal shield.",
            "Double-click that capacitor on the board. The schematic jumps to it, so you can confirm it sits on the right line.",
            "Measure there with the board powered off and the battery disconnected, and compare with a good reference. [Diode mode readings](/blog/diode-mode-readings-phone-motherboard/) explains how.",
          ],
        },
        {
          p: "The same loop is the heart of [finding a short on a phone motherboard](/blog/how-to-find-a-short-on-a-phone-motherboard/): list every part on a rail in the schematic, then find each one on the board.",
        },
      ],
    },
    {
      h: "When cross-search finds nothing",
      body: [
        {
          ul: [
            "**Different board version.** The schematic and the board come from different revisions, so a part was renamed or moved. Check that both files match the board on your bench. [Why PDF schematics go out of date](/blog/why-pdf-schematics-go-out-of-date/) explains why this happens.",
            "**Different net names.** A net can be named a little differently in the two files. Search a part on the same line instead, then click its pin to light the net.",
            "**Partial matches in the schematic.** A short name can match inside longer names. Turn **Whole word** on and search again.",
            "**Wrong tab selected.** The search always goes to the selected tab in the other row. Select the right board or schematic and try again.",
          ],
        },
      ],
    },
  ],
  mistakes: [
    "Double-clicking a pin and expecting to find the pin number in the schematic. The search uses the pin's net name; double-click the part body to search the part.",
    "Leaving the wrong board tab selected. The search goes to the selected tab in the other row, not to the board you happen to be thinking of.",
    "Using a schematic from another board revision and trusting a near match.",
    "Searching a short name with Whole word off and taking the first hit as the right one.",
  ],
  faq: [
    {
      q: "Do I have to use the side-by-side layout?",
      a: "No. Cross-search also works between separate tabs and switches to the other tab when it finds a match. Side by side is easier because you see both views at once.",
    },
    {
      q: "Can I search between two schematics?",
      a: "Yes. With Layout → PDF + PDF, a double-click on a name in one schematic searches the other schematic.",
    },
    {
      q: "Why does double-clicking a pin search for a net?",
      a: "A schematic page shows parts and net names, not pad positions. The net name is what you will find on the page at that pin. To search for the part, double-click its body instead.",
    },
    {
      q: "What does Paste & find do?",
      a: "It takes the text you copied last and searches the board for it. It is handy when you have a part or net name in your notes.",
    },
  ],
} satisfies Post;
