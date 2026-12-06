import type { Post } from "../types";

export default {
  slug: "trace-under-shields-layers-board-photo",
  lang: "en",
  title: "Tracing under shields with layers and the board photo overlay",
  seoTitle: "Trace under shields with layers and the board photo",
  description:
    "Plan work under a phone board shield: find the hidden parts in the boardview, follow the copper layer by layer and match it to the real board with the photo.",
  cluster: "diagnose",
  date: "2027-02-12",
  cover: "layers",
  tag: "Layers & photo",
  answer:
    "Before you remove a shield, find what sits under it in the boardview: click a pin to light its whole net, and turn on airwires to find a point outside the shield where you can measure. On boards with copper lines, turn the layers on one at a time to see where the net runs, and on boards that include a photo, overlay it to match the drawing to the real board. Remove the shield only when your readings say the fault is under it.",
  sections: [
    {
      h: "Why shields make tracing hard",
      body: [
        {
          p: "A **shield** (also called a can) is a thin metal cover soldered over a group of parts. It blocks radio interference and protects the parts under it. It also hides them. Taking it off needs heat, and heat near chips, glue and plastic parts brings its own risks.",
        },
        {
          p: "So the rule is simple: plan before you heat. A **boardview**, the drawing of every part and connection on the board, shows the parts under the shield as well. Use it to see what is there, where the lines go, and where you can measure from outside.",
        },
        {
          p: "New to boardviews? Read [mobile phone boardview explained](/blog/mobile-phone-boardview-explained/) first.",
        },
      ],
    },
    {
      h: "See what is under the shield",
      body: [
        {
          ol: [
            "Open the board. Search the part or net you suspect with the search field in the board toolbar (**Search nets and components**).",
            "Click a pin on that net. The whole net lights up, including the pins under the shield.",
            "Turn on **Show ratsnest (airwires)**. Thin lines run from the pin you clicked to every other pin on the net, so you see at a glance which pins sit outside the shield.",
            "Open the pin info panel. The **NET CONNECTIONS** table lists every part and pin on the net. Click a row to go to it.",
            "Click **Switch board side (top / bottom)** to check the other side. A line often reaches the other side through a **via**, a small plated hole that joins layers, and a part there may be easier to reach.",
          ],
        },
        {
          p: "Each pin outside the shield is a place to measure without removing anything. In diode mode every point on the same net reads the same, so a capacitor you can reach tells you about the pin under the shield. See [diode mode readings](/blog/diode-mode-readings-phone-motherboard/) for the method.",
        },
      ],
    },
    {
      h: "Follow the copper with layers",
      body: [
        {
          p: "A phone board is a stack of copper **layers** pressed together. You can see the lines on the top and bottom layers; the inner layers are hidden. Some board files include these copper lines (traces). On those boards, Schemax shows them layer by layer.",
        },
        {
          ol: [
            "Click **Show trace layers** in the board toolbar. Layer tabs appear along the bottom of the board: **All**, then one tab per copper layer (L1, L2 and so on).",
            "A board with several layers opens with the tabs showing and no layer lit. Click a tab to turn that layer on or off. Click **All** to turn every layer on, or off when they are all on already.",
            "Pick your net. Its pins and copper light up on the layers you have turned on.",
            "Turn the layers on one at a time to see where the net's copper runs on each.",
            "Hover over a line to see which layer it is on, and over a via to see which layers it joins.",
          ],
        },
        {
          p: "You cannot put a probe on an inner layer, and you do not need to. The layers show you the route, so you know which pads at each end belong to the line and where it changes side. Measure at those ends.",
        },
        {
          note: "In layer view, Schemax lights the net's pins and copper but not the whole parts, so the route stands out. Click a part's body when you want the part itself selected.",
        },
      ],
    },
    {
      h: "Match the drawing to the real board with the photo",
      body: [
        {
          p: "Some board files include a photo of the real board. When a file has one, the **Overlay board photo** button appears in the board toolbar. Most files do not have a photo, so if you do not see the button, this board has none.",
        },
        {
          ol: [
            "Click the photo button to lay the photo under the drawing.",
            "Right-click the same button to open the opacity slider.",
            "Lower the opacity to see the drawing clearly; raise it to see more of the real board.",
          ],
        },
        { p: "Use the photo to:" },
        {
          ul: [
            "see how the area around the shield looks on a real board, with its parts and connectors;",
            "match a part in the drawing to the real part on the board on your bench;",
            "spot parts that look different on your board, such as missing, moved or damaged ones;",
            "make sure you are looking at the right side before you heat anything.",
          ],
        },
      ],
    },
    {
      h: "A routine before you remove a shield",
      body: [
        {
          ol: [
            "Name the suspect net or part from the symptom and the schematic. [Cross-search](/blog/schematic-to-board-cross-search/) takes you from a schematic name to the board in one double-click.",
            "Light the net, turn on airwires and list every pin in the pin info panel.",
            "Find a point outside the shield and measure there in diode mode, with the board powered off and the battery disconnected.",
            "Compare with a known-good board, or with the reading Schemax shows on boards that include diode readings.",
            "If the reading is normal, the line itself is most likely fine and the shield can stay on. If it is wrong, follow the layers to see which parts under the shield sit on that line.",
            "Only then remove the shield, and check those parts first.",
          ],
        },
        {
          p: "For a dead short on a rail under a shield, see [how to find a short on a phone motherboard](/blog/how-to-find-a-short-on-a-phone-motherboard/).",
        },
      ],
    },
  ],
  mistakes: [
    "Removing a shield before measuring from outside it. Many faults can be confirmed at a reachable point on the same net.",
    "Looking only at the top side. Nets often continue on the bottom side through vias.",
    "Turning every layer on at once and losing the line in the clutter. Look at one layer at a time.",
    "Treating the photo as the truth for your board. It shows one board; yours may be a different version or have parts missing.",
  ],
  faq: [
    {
      q: "Why don't I see layer tabs on my board?",
      a: "Only board files that include copper lines (traces) have layers to show. On other files, use the net highlight, airwires and the pin info panel.",
    },
    {
      q: "Why is there no photo button?",
      a: "The button appears only when the board file includes a photo. Most files do not.",
    },
    {
      q: "Can I measure an inner-layer line directly?",
      a: "No. Measure at the pads at either end of the line. The layers show you where it runs.",
    },
    {
      q: "Does the boardview show parts under the shield?",
      a: "Yes. The boardview draws every part in the file, whether a shield covers it or not.",
    },
  ],
} satisfies Post;
