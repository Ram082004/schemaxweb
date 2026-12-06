import type { Post } from "../types";

export default {
  slug: "how-to-read-a-mobile-phone-schematic",
  lang: "en",
  title: "How to read a mobile phone schematic: power rails, net names and page links",
  seoTitle: "How to read a mobile phone schematic: rails and nets",
  description:
    "Read a mobile phone schematic step by step: part designators, power rails like VBUS and VBAT, net names that join pages, and page links to follow any signal.",
  cluster: "read",
  pillar: true,
  date: "2026-12-06",
  cover: "schematic",
  tag: "Read schematics",
  alternate: "mobile-schematic-kaise-padhe",
  answer:
    "A mobile phone schematic is a set of pages that shows every part on the board and how each pin connects. Read it in three moves: identify a part by its designator, follow a power rail by its net name, and use page links to jump to the next place that net appears. Two pins with the same net name are connected, even when they sit on different pages.",
  sections: [
    {
      h: "What a phone schematic shows, page by page",
      body: [
        {
          p: "A schematic is a drawing of connections, not positions. Each part is a symbol, and lines and net names show which pins are joined. Where a part sits on the real board is shown by a boardview, so most repairs need both. See [mobile phone boardview explained](/blog/mobile-phone-boardview-explained/).",
        },
        {
          p: "Most phone schematics split the circuit into blocks of one or more pages. The first page often has an index or a block diagram that lists which page holds what. Common blocks:",
        },
        {
          ul: [
            "**Power:** the battery connector, the PMIC (power management IC, the chip that makes most of the phone's supply voltages) and its outputs.",
            "**Charging:** the USB port, the charging IC and the lines between them.",
            "**Processor and memory:** the SoC (system on chip, the main processor) and its RAM and storage.",
            "**Display, touch and cameras:** mostly connectors, filters and the supplies that feed them.",
            "**Audio, sensors, SIM and SD card:** smaller blocks, often one page each.",
            "**RF:** the modem, transceiver, power amplifiers and antenna paths.",
          ],
        },
        {
          p: "Before you trace anything, read the title block in the corner of a page. It usually carries the board name, a revision and the page number. Compare it with the board code printed on the board in your hand. If the revision does not match, part numbers, values and even net names can differ.",
        },
        { note: "Start every job on the index page. It saves a lot of scrolling." },
      ],
    },
    {
      h: "Read part designators, values and pins",
      body: [
        {
          p: "Every part has a reference designator: a letter prefix and a number, such as C1203 or U2001. The letters tell you the kind of part, and the same designator appears on the boardview.",
        },
        {
          table: {
            head: ["Prefix", "Part", "What to expect"],
            rows: [
              ["R", "Resistor", "Value in ohms, such as 10K or 100R."],
              ["C", "Capacitor", "Value such as 1UF or 100NF. Many filter power rails."],
              ["L", "Inductor (coil)", "A larger inductor next to the PMIC usually belongs to a switching regulator output."],
              ["U", "IC (chip)", "PMIC, charging IC, SoC, memory, amplifiers, sensors."],
              ["D", "Diode", "Includes TVS and ESD protection diodes on connector lines."],
              ["Q", "Transistor or MOSFET", "Load switches and drivers."],
              ["J", "Connector", "Battery, display, camera, USB port, board-to-board."],
              ["FL", "Filter", "EMI filters on display and camera lines, and RF filters."],
              ["Y", "Crystal or oscillator", "The clock source for the SoC, PMIC or RF section."],
            ],
          },
        },
        {
          p: "Next to the designator you usually see the value and often a size code such as 0201 or 0402. Parts marked **NC**, **NF** or **DNP** are not fitted. A schematic often covers several variants of a board, so not every part drawn on the page exists on your board.",
        },
        {
          p: "Small chips show numbered pins. Large BGA chips (the SoC, PMIC and memory sit on a grid of solder balls) use ball names made of a row letter and a column number, such as A1 or K12. A big chip is usually split into several symbol pieces, one per function, so the same U number can appear on many pages.",
        },
        {
          p: "Test points usually carry a **TP** prefix. They are bare pads placed so you can touch a probe on a signal. When you find one on a net you are tracing, note it down: it is often the easiest place to measure.",
        },
      ],
    },
    {
      h: "Follow a power rail from source to load",
      body: [
        {
          p: "A power rail is a net that carries a supply voltage. Most bench faults, such as no power, no charging or a short, start with one rail. Rail names usually tell you the voltage, the source or both. The names below are common patterns; your schematic may use others.",
        },
        {
          table: {
            head: ["Name or prefix", "Usually means"],
            rows: [
              ["VBUS", "The input from the USB port: 5 V from a normal charger, higher with some fast chargers."],
              ["VBAT", "The battery voltage, straight from the battery connector."],
              ["VSYS", "The main system rail that the PMIC and large loads run from. Some makers use their own name, such as VPH_PWR or PP_VDD_MAIN."],
              ["PP_ prefix", "Power rail. Some schematics start every rail name with PP, for example PP1V8 for a 1.8 V rail."],
              ["VDD_ and VCC_", "A supply rail or a chip's supply pin. The rest of the name often names the block, such as VDD_CAM or VCC_LCD (example names)."],
              ["1V8, 1P8, 2V8", "The voltage written inside the name. The V or P stands for the decimal point: 1V8 and 1P8 both mean 1.8 V."],
            ],
          },
        },
        { p: "The power path in most phones runs the same way, even when the names change:" },
        {
          ol: [
            "VBUS comes in at the USB port, usually through a protection part such as a TVS diode or an over-voltage protection IC.",
            "The charging IC turns VBUS into charging current for the battery and feeds the main system rail.",
            "VBAT and the system rail feed the PMIC.",
            "The PMIC makes many smaller rails: bucks (switching regulators with an inductor at the output) for heavy loads, and LDOs (linear regulators) for light ones.",
            "Each rail reaches its loads: the SoC, memory, display, cameras and sensors.",
          ],
        },
        {
          p: "To trace a rail, search its exact name and list every page it appears on. Sort the hits into three groups: where it is made (the source), what switches it on (an enable signal, often ending in _EN), and what uses it (the loads). The source is usually a PMIC pin, an inductor or a load switch. The filter capacitors on the rail are the easiest places to measure.",
        },
        { note: "Rail names are not standard across brands. Use the table to learn the pattern, then confirm every name on your own schematic." },
      ],
    },
    {
      h: "Use net names and page links to cross pages",
      body: [
        {
          p: "A net is one electrical connection: every pin and wire that is joined together. On a schematic, the net name is the real link. Two pins labelled with the same net name are connected, even if one is on page 3 and the other on page 27. You will rarely see a line drawn across pages. The name does the joining.",
        },
        {
          p: "Many schematics also put an off-page connector at the end of a line. It is a flag or arrow shape with the net name inside and a page reference next to it. The reference tells you where the net continues. Formats vary: you may see a plain page number, or a page and a zone, such as 12C4 for page 12, zone C4 (an example).",
        },
        {
          p: "Zones work like a map grid. Letters run down the side of the page and numbers run along the top. C4 means row C, column 4. Jump to the page, then look in that square.",
        },
        { h3: "Signal names that tell you more" },
        {
          ul: [
            "**_N, _L or _B at the end**, or a bar over the name, usually means active low: the signal does its job when it is pulled to 0 V, as in RESET_N.",
            "**_P and _N pairs** are differential lines that travel together, such as USB data or MIPI display and camera lanes.",
            "**SCL and SDA** are an I2C bus, a clock and a data line that many chips share. The same bus name can appear on many pages.",
            "**_EN at the end** marks an enable: the signal that switches a regulator or load switch on.",
            "**_CONN or _CON at the end** often marks the connector side of a net, after a filter or protection part.",
          ],
        },
        {
          p: "This catches many people out. A signal often passes through a series resistor, ferrite bead or filter, and each side of that part is a different net with its own name. When a trace seems to end, follow the name on the part's other pin.",
        },
      ],
    },
    {
      h: "Example: follow a 1.8 V camera rail",
      body: [
        {
          p: "Here is the method on one generic example. The names are examples, not taken from a real model.",
        },
        {
          ol: [
            "A camera is not detected. On the camera connector page, you find a supply pin on the net VDD_CAM_1V8.",
            "You search VDD_CAM_1V8. The hits are the connector page, two filter capacitors near the connector, and the PMIC page.",
            "On the PMIC page, the net leaves a pin marked as an LDO output. You note the PMIC designator and any enable signal drawn for that LDO.",
            "You note the two capacitors on the net. These are your measuring points on the board.",
            "You find one of those capacitors on the boardview and measure. With the phone powered on, you check the voltage. With the phone off and the battery disconnected, you take a diode-mode reading to ground.",
          ],
        },
        {
          p: "Stop there. The measurement tells you whether the rail is missing, low or shorted to ground. The next step depends on the board in front of you. For a shorted rail, read [how to find a short on a phone motherboard](/blog/how-to-find-a-short-on-a-phone-motherboard/). To understand the reading itself, read [diode-mode readings on a phone motherboard](/blog/diode-mode-readings-phone-motherboard/).",
        },
        {
          note: "Safety: take diode-mode and resistance readings only with the board powered off and the battery disconnected. A powered rail gives a wrong reading and can damage your meter or the board.",
        },
      ],
    },
    {
      h: "Read schematics faster in Schemax",
      body: [
        {
          p: "Schemax opens schematics from its cloud library, organised by brand and model. The schematic viewer is built around the method above:",
        },
        {
          ul: [
            "Type a net or part name in the **Find in schematic** box. Every hit is highlighted on the page.",
            "Open the **occurrences panel** to see every hit in one list. Click a hit to jump to it. This is the fastest way to sort a rail into source, enable and loads.",
            "Turn **Whole word** on to match only the full name, so a search for R12 does not also stop on R120 and R1201. Turn it off to catch every name that contains your text.",
            "Use the page box and the previous and next page buttons to follow a page reference. Rotate the page when it is drawn sideways, and zoom in on dense areas.",
            "Choose **Layout → PDF + PCB** in the tab row to put the schematic next to the board. Double-click a net or part name in one view and the other highlights it. If the two files name it differently, right-click and use **Find Net** or **Find Component**.",
          ],
        },
        {
          p: "The full side-by-side method is in [schematic to board cross-search](/blog/schematic-to-board-cross-search/).",
        },
      ],
    },
  ],
  mistakes: [
    "Using a schematic for a different board revision. Check the board code on the board against the title block before you trust a net name or a part number.",
    "Treating a net that ends at a resistor, bead or filter as a dead end. It carries on under a new name on the other pin.",
    "Assuming a rail name means the same thing on every brand. Confirm the source on your own schematic.",
    "Taking diode-mode or resistance readings with the battery connected. Power the board off and disconnect the battery first.",
    "Hunting for parts marked NC or DNP on the board. They are drawn but not fitted.",
  ],
  faq: [
    {
      q: "Are two pins with the same net name always connected?",
      a: "On the same schematic, yes. The same name means the same net, whatever page each pin is on. Names are not shared between different schematics, so do not mix files from two models.",
    },
    {
      q: "What does 1V8 or 1P8 mean in a net name?",
      a: "It is the voltage of the rail. The V or P stands for the decimal point, so both mean 1.8 V.",
    },
    {
      q: "Why can't I find a part from the schematic on the board?",
      a: "It may be marked NC or DNP and not fitted, it may belong to another board variant, or it may be on the other side of the board. Check the revision first, then flip the board.",
    },
    {
      q: "Is a schematic the same as a boardview?",
      a: "No. The schematic shows connections and values; the boardview shows where each part and pin sits. Most repairs need both, side by side.",
    },
  ],
} satisfies Post;
