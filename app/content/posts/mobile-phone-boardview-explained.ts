import type { Post } from "../types";

export default {
  slug: "mobile-phone-boardview-explained",
  lang: "en",
  title: "Mobile phone boardview explained: pads, nets, airwires and layers",
  seoTitle: "Mobile phone boardview explained: pads, nets, layers",
  description:
    "What a mobile phone boardview shows: part outlines, pads, nets, airwires, layers and diode readings, and how to use each one when you trace a fault on a board.",
  cluster: "read",
  date: "2026-12-22",
  cover: "board2",
  tag: "Boardview basics",
  answer:
    "A boardview is a map of the real phone board. It shows every part's outline and name, every pad, and the net each pad belongs to. Click a pad and every pad on the same net lights up, airwires draw the connections between them, and layers show where the copper runs inside the board.",
  sections: [
    {
      h: "What a boardview is, and what it is not",
      body: [
        {
          p: "A schematic tells you how parts connect. A boardview tells you where they are. It is drawn from the board's design data, so each part sits in its real position, at its real size, on the top or the bottom side of the board.",
        },
        {
          p: "A boardview is not a photo. You see outlines, pads and labels, not solder and chips. Some boards also come with a photo of the real board that you can show underneath, which is covered below.",
        },
        {
          p: "In Schemax, boardviews open from the cloud library, organised by brand and model. XZZ .pcb and SSX boards are supported. See [how to open an XZZ .pcb boardview file on Windows](/blog/open-xzz-pcb-boardview-file-on-windows/) for the steps.",
        },
      ],
    },
    {
      h: "Parts and pads",
      body: [
        {
          p: "Every part is drawn as an outline with its designator: R for resistors, C for capacitors, L for inductors, U for chips, J for connectors, and so on. These are the same names the schematic uses, which is what lets you move between the two.",
        },
        {
          p: "A pad is the metal spot where a part's pin is soldered. A small resistor or capacitor has two pads. A large chip such as the PMIC (power management IC) or the processor sits on a grid of round pads, one for each solder ball underneath it.",
        },
        {
          ul: [
            "Hover over a pad to see the part, the pin and the net.",
            "Click a pad to select it, and open the **pin info panel** to read its details.",
            "Use **Switch board side** to flip between top and bottom, **Rotate** to match the board in your hand, and **Fit to view** to see the whole board again.",
          ],
        },
      ],
    },
    {
      h: "Nets: what is joined to what",
      body: [
        {
          p: "A net is one electrical connection: every pad joined together by copper. Each pad belongs to one net, and the net has a name, such as VBAT, GND or a signal name taken from the schematic.",
        },
        {
          p: "Click a pad and Schemax lights up every pad on the same net across the board. Use **Previous pin on net** and **Next pin on net** to walk the net from pad to pad; the view moves to each one.",
        },
        {
          p: "You can also type a net or part name in the **Search nets & parts** box. With the schematic open next to the board, double-click a name in one view to find it in the other. That method is in [schematic to board cross-search](/blog/schematic-to-board-cross-search/).",
        },
        {
          note: "GND (ground) connects to a very large number of pads. Clicking a ground pad lights up most of the board. That is normal, not a fault in the file.",
        },
      ],
    },
    {
      h: "Airwires: connections, not copper",
      body: [
        {
          p: "Airwires are straight lines drawn from pad to pad for every connection of a net. Turn them on with the **Airwires** button.",
        },
        {
          p: "They answer one question fast: which parts does this net reach? A rail that feeds parts on both sides of the board, or a signal that runs from a connector to a chip, shows up as a clear set of lines.",
        },
        {
          p: "An airwire is a simple straight line, not a track. The real copper path bends around other parts and changes layer through vias. Do not use airwires to guess where a track is broken. Use layers for that.",
        },
      ],
    },
    {
      h: "Layers: what is inside the board",
      body: [
        {
          p: "A phone board is made of many thin copper layers pressed together. You can see only the outer two. A track between two pads often runs on an inner layer and moves between layers through vias, which are small plated holes.",
        },
        {
          p: "On boards that include copper lines, the **Layers** button shows them. The layer tabs let you turn each layer on or off, so you can look at one layer at a time or all of them together. Pick a net and use the arrows on the net bar to step to each place the net runs; the bar shows which layer you are on.",
        },
        {
          p: "Some boards also include a photo of the real board. Turn it on with the **Photo** button, then right-click the same button to set the photo opacity. This helps when parts sit under a shield. See [trace under shields with layers and the board photo](/blog/trace-under-shields-layers-board-photo/).",
        },
      ],
    },
    {
      h: "Diode readings on pins",
      body: [
        {
          p: "Some boards include an expected diode-mode reading for each pin. Turn on **Diode** and each pin that has a reading shows it. Compare it with your own meter. A reading near zero on a rail that should read higher points to a short to ground. A much higher or open reading can point to a broken connection.",
        },
        {
          p: "Treat the values as a guide. Readings differ a little between meters, so look for a clear difference, not a small one. The full method is in [diode-mode readings on a phone motherboard](/blog/diode-mode-readings-phone-motherboard/).",
        },
        {
          note: "Safety: take diode-mode and resistance readings only with the board powered off and the battery disconnected.",
        },
      ],
    },
  ],
  mistakes: [
    "Reading airwires as real tracks. They show what connects, not the route the copper takes.",
    "Looking on one side only. Flip the board with Switch board side before you decide a part is missing.",
    "Using a boardview for a different board revision. Check the board code on the real board first.",
    "Taking diode readings with the battery connected. Disconnect it and keep the board powered off.",
  ],
  faq: [
    {
      q: "Is a boardview the same as a schematic?",
      a: "No. The schematic shows connections and values. The boardview shows positions on the real board. Use them together, side by side.",
    },
    {
      q: "Why does clicking GND light up almost everything?",
      a: "Ground connects to most parts on the board. Pick a smaller net, or zoom in to the area you care about.",
    },
    {
      q: "Do all boards show layers, diode readings and a photo?",
      a: "No. Copper lines, diode readings and board photos appear only on boards that include them.",
    },
    {
      q: "What is a via?",
      a: "A small plated hole that joins copper on one layer to copper on another layer.",
    },
  ],
} satisfies Post;
