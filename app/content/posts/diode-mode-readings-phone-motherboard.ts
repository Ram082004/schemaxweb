import type { Post } from "../types";

export default {
  slug: "diode-mode-readings-phone-motherboard",
  lang: "en",
  title: "Diode mode on a phone motherboard: taking readings and comparing them",
  seoTitle: "Diode mode readings on a phone motherboard",
  description:
    "How to take diode mode readings on a phone motherboard safely, which probe goes where, and how to compare them with a good board or the reading in Schemax.",
  cluster: "diagnose",
  date: "2026-12-31",
  cover: "diode",
  tag: "Diode mode",
  answer:
    "With the battery disconnected, set the meter to diode mode, put the red probe on ground and the black probe on the pin or test point, and wait for the number to settle. Compare it with a known-good board, or with the reading Schemax shows for that pin, measured the same way. Near 0.000 means a short to ground, OL means the line is open, and a big difference from the reference points to a fault on that line.",
  sections: [
    {
      h: "What a diode-mode reading tells you",
      body: [
        {
          p: "**Diode mode** is the meter setting marked with the diode symbol. The meter pushes a small current between its probes and shows the voltage across them, in volts. On a phone board you get numbers like 0.432 or 0.610 (example values).",
        },
        {
          p: "Every line on the board connects to chips, and inside those chips are small protection diodes. Measured from ground, each line gives a steady reading that depends on what it connects to. A good board gives the same reading on the same line every time. A damaged chip, a missing part or a broken line changes it.",
        },
        {
          ul: [
            "**Near 0.000**: a short to ground. Something on the line has failed.",
            "**OL** (over limit): open, no path. The line may be broken, a pad lifted or a part missing. On a few lines OL is normal.",
            "**Close to the reference**: the line is most likely fine.",
            "**Clearly higher or lower than the reference**: suspect a damaged chip or a broken connection on that line.",
          ],
        },
        {
          p: "Every point on the same **net** (a named connection between pins) reads the same. That is useful: you can measure a net wherever it is easiest to reach.",
        },
      ],
    },
    {
      h: "Set up the board and the meter safely",
      body: [
        {
          ol: [
            "Power the board off. Disconnect the battery, the charger and any power supply leads. Diode readings on a live board are wrong, and you can damage the board or the meter.",
            "Set the meter to diode mode. Touch the probes together: the meter should read close to 0.000. Apart, it should show OL.",
            "Pick a solid ground point, such as a ground pad or a clean screw-hole ring. If you are not sure it is ground, click a pin near it in the boardview: the net bar shows its net name, such as GND.",
            "Put the **red probe on ground** and the **black probe on the test point**. This is the usual way in Indian phone repair.",
          ],
        },
        {
          note: "Conventions differ. Some technicians and some reference lists put the black probe on ground, and the numbers come out different. What matters is that you measure the same way as the reference you compare against.",
        },
      ],
    },
    {
      h: "Take a clean reading",
      body: [
        {
          ul: [
            "Touch the pad, the end of a capacitor, or a test point, and hold the probe still.",
            "Wait for the number to settle. Lines with large capacitors start low and climb for a moment before they settle. Read the final number.",
            "Touch only one pad. Bridging two pads gives a mixed reading.",
            "Clean flux and dirt off the pad first. A dirty pad can read OL even on a good line.",
            "Write each reading down next to its pin or net name, so you can compare later.",
          ],
        },
      ],
    },
    {
      h: "Compare with a good board or the reading in Schemax",
      body: [
        { p: "A reading means little on its own. Compare it with one of these references:" },
        {
          ul: [
            "**A known-good board** of the same model and board version. Measure the same pin with the same meter and the same probe setup.",
            "**The reading in Schemax.** On boards that include diode readings, click **Show diode readings** in the board toolbar and zoom in: the expected value appears on each pin. Hover over a pin and its info card shows the reading too, with the net name and the side of the board.",
          ],
        },
        {
          p: "Small differences are normal. Meters differ a little, and so do board versions. Look for clear differences, not the last digit.",
        },
        {
          table: {
            head: ["Your reading (example)", "Reference (example)", "What it suggests"],
            rows: [
              ["0.452", "0.448", "The line looks fine"],
              ["0.002", "0.448", "Short to ground on this line"],
              ["OL", "0.448", "Open line: broken trace, lifted pad or missing part"],
              ["0.210", "0.448", "Lower than normal: a part on the line may be leaking to ground"],
              ["0.780", "0.448", "Higher than normal: a chip or connection on the line may be damaged"],
            ],
          },
        },
        {
          p: "All values in this table are examples to show the idea. They are not readings for any real model.",
        },
      ],
    },
    {
      h: "Use readings to follow a fault",
      body: [
        {
          p: "Readings become a method when you measure a group of pins and compare each one with its reference.",
        },
        {
          ol: [
            "Pick the connector or chip linked to the fault, for example the display connector when the display stays blank.",
            "Measure every pin and write the readings down.",
            "Compare each pin with the reference, and mark the ones that differ.",
            "In the boardview, click a pin that differs. Its whole net lights up. Use **Previous pin on net** and **Next pin on net** to visit every part on that line, or turn on **Show ratsnest (airwires)** to see every connection at once.",
            "Follow the line through series parts such as resistors and filters, where the net name changes. Measure on each side. The side that reads wrong tells you which part of the line holds the fault.",
          ],
        },
        {
          p: "When a power rail reads near 0.000, go to [how to find a short on a phone motherboard](/blog/how-to-find-a-short-on-a-phone-motherboard/). To jump between the schematic and the board while you do this, see [cross-search in practice](/blog/schematic-to-board-cross-search/). If the line runs under a metal shield, [tracing under shields](/blog/trace-under-shields-layers-board-photo/) shows how to find a point you can reach.",
        },
      ],
    },
  ],
  mistakes: [
    "Measuring with the battery or charger connected. Diode readings on a powered board are wrong and can damage the meter.",
    "Mixing probe conventions. A reference taken with black on ground does not match a reading taken with red on ground.",
    "Reading too early on rails with large capacitors. Wait for the number to settle.",
    "Treating a small difference in the last digit as a fault. Meters and board versions differ a little.",
    "Using a poor ground point, such as a dirty or corroded frame, which gives unsteady readings.",
  ],
  faq: [
    {
      q: "Which probe goes on ground?",
      a: "In Indian phone repair the usual way is red on ground and black on the test point. Conventions differ, so use the same setup as your reference.",
    },
    {
      q: "Why is my reading a little different from the one in Schemax?",
      a: "Meters differ a little, and so do board versions. Look for clear differences, such as near 0.000, OL or a big jump, not the last digit.",
    },
    {
      q: "Do all boards in Schemax show diode readings?",
      a: "No. Only boards that include them. On other boards, compare with a known-good board.",
    },
    {
      q: "Is OL always a fault?",
      a: "No. A few lines read OL even on a good board. Compare with the reference before you decide.",
    },
  ],
} satisfies Post;
