import type { Post } from "../types";

export default {
  slug: "how-to-find-a-short-on-a-phone-motherboard",
  lang: "en",
  title: "How to find a short on a phone motherboard",
  description:
    "Find a short on a phone motherboard step by step: confirm it in diode mode, list every part on the rail, inject voltage safely and spot the part that heats up.",
  cluster: "diagnose",
  pillar: true,
  date: "2027-01-09",
  cover: "diode",
  tag: "Find the short",
  answer:
    "Confirm the short in diode mode with the battery disconnected: a reading near 0.000 between a rail and ground means that rail is shorted. Then use the schematic and the boardview to list every part on the rail, and find the faulty one by splitting the rail or by injecting a low, current-limited voltage and looking for the part that heats up. Measure the rail again after you remove the suspect part, before you replace anything.",
  sections: [
    {
      h: "Know what a short looks like",
      body: [
        {
          p: "A **short** here means a supply line on the board has a direct path to ground through a failed part. The failed part is often a small capacitor. Sometimes it is a chip. Technicians call each supply line a **rail**: one named connection that carries a supply voltage to many parts at once. That named connection is a **net**. Every line on the board, rail or signal, is a net with its own name.",
        },
        { p: "Common signs of a shorted rail:" },
        {
          ul: [
            "The phone is dead, or it restarts again and again.",
            "A **DC power supply** (a bench supply with adjustable voltage and a current limit) shows current the moment you connect the board, before you press the power button.",
            "One spot on the board gets warm when power is connected.",
            "The phone takes some charging current but never turns on.",
          ],
        },
        {
          p: "None of these signs proves a short on its own. A meter reading does. The steps below take you from that reading to the exact part.",
        },
        {
          note: "Safety first: every diode-mode and resistance check in this guide is done with the board powered off and the battery disconnected. Unplug the charger and the power supply leads too.",
        },
      ],
    },
    {
      h: "Confirm the short in diode mode",
      body: [
        {
          p: "**Diode mode** is the meter setting marked with the diode symbol. The meter sends a small current through the line and shows the voltage drop, such as 0.432. On a good phone board, each net gives its own steady reading to ground. For the full method, read [diode mode on a phone motherboard](/blog/diode-mode-readings-phone-motherboard/).",
        },
        {
          ol: [
            "Disconnect the battery and every cable. Set the meter to diode mode.",
            "Put the red probe on ground and the black probe on the rail. This is the usual way in Indian phone repair. Conventions differ, so always measure the same way as the reference you compare against.",
            "Touch a capacitor on the rail, or a test point. Hold still and wait for the number to settle.",
            "Read it. Near 0.000 means a short to ground. OL means open: no path at all. A number close to the normal reading means the rail is fine.",
          ],
        },
        {
          p: "Compare with a known-good board of the same model, or with the reading Schemax shows for that pin. On boards that include diode readings, click **Show diode readings** in the board toolbar and zoom in: the expected value appears on each pin. Some large rails read lower than others even on a good board, so do not call a rail shorted until you have compared it.",
        },
        {
          p: "A diode reading confirms the short, but it does not tell you where it is. Every point on the same net shows the same number, whether you touch a capacitor next to the faulty part or one at the far end of the board. That is why you need the next steps.",
        },
      ],
    },
    {
      h: "List every part on the shorted rail",
      body: [
        {
          p: "Before you heat anything, find out what the rail is and what sits on it. The schematic tells you the rail's name, its normal voltage and which chip makes it. The boardview shows where each of those parts sits on the real board. New to schematics? Start with [how to read a mobile phone schematic](/blog/how-to-read-a-mobile-phone-schematic/).",
        },
        {
          ol: [
            "Open the schematic and the board side by side: click **Layout** in the tab bar and pick **PDF + PCB**.",
            "In the schematic, search the rail name. Every hit is highlighted, and the occurrences panel lists every hit with its page. Step through them to see each part the rail feeds.",
            "Note the rail's normal voltage. Rail names often carry it, such as PP1V8 or VDD_1V8 for 1.8 V (example names), but naming differs by brand. Check the page where the rail is made to be sure.",
            "Double-click the rail name in the schematic. The board view finds the same net and lights it up.",
            "On the board, click any pin on the rail. Its whole net lights up. Open the pin info panel: the **NET CONNECTIONS** table lists every part and pin on that net. Use **Previous pin on net** and **Next pin on net** to visit each one.",
            "Click **Switch board side (top / bottom)** to check the parts on the other side, and turn on **Show ratsnest (airwires)** to draw a line from the pin you clicked to every other pin on the net.",
          ],
        },
        {
          p: "Now you have a short list: the capacitors on the rail, the coil or resistor that feeds it, the chip that makes it and the chips that use it. Look at each one under the microscope. Cracks, burn marks, bulges and liquid marks often point straight at the culprit.",
        },
        {
          p: "The double-click search works in both directions. [Cross-search in practice](/blog/schematic-to-board-cross-search/) shows the full routine.",
        },
      ],
    },
    {
      h: "Split the rail to narrow the search",
      body: [
        {
          p: "Many rails pass through a coil (an **inductor**), a fuse or a 0-ohm resistor on the way from the chip that makes them to the parts that use them. The schematic shows these parts in the rail's path. They make good split points.",
        },
        {
          ol: [
            "Find a split point in the schematic, then double-click it to find it on the board.",
            "With the board unpowered, lift or remove that part.",
            "Measure diode mode on both sides of the gap.",
            "The side that still reads near 0.000 holds the short. The other side should now show its normal reading.",
          ],
        },
        {
          p: "This tells you whether the fault is on the source side, often the power chip itself, or among the parts that use the rail. It also cuts the number of suspects in half. Refit the part once you have found the fault.",
        },
      ],
    },
    {
      h: "Inject voltage safely and find the part that heats up",
      body: [
        {
          p: "**Voltage injection** means feeding a low, current-limited voltage into the shorted rail from a DC power supply. The current flows through the failed part, and that part warms up first. You then look for the warm spot.",
        },
        {
          note: "Set the voltage at or below the rail's normal voltage, never above it. Start low, for example around 1 V for a rail that normally runs at 1.8 V (example values), and raise it slowly only if nothing warms up. Set a low current limit before you connect, and raise it in small steps.",
        },
        {
          ol: [
            "Disconnect the battery. Keep the board away from anything that can burn or melt.",
            "Set the voltage and the current limit before you connect the leads.",
            "Check polarity twice: black (negative) lead to a solid ground point, red (positive) lead to a capacitor or test point on the shorted rail. Reversed polarity can damage more parts.",
            "Turn the output on for a few seconds at a time, then turn it off and check for heat. Do not leave it running.",
            "If the supply sits at its current limit with a very low voltage, the short is taking the current. That is expected.",
            "If nothing warms up, raise the current limit a little and try again. Do not raise the voltage past the rail's normal voltage.",
          ],
        },
        { p: "Ways to see which part is warm:" },
        {
          ul: [
            "**Thermal camera**: shows the hot spot as a bright patch. The fastest way if you have one.",
            "**Rosin or flux smoke**: coat the area with a thin layer of rosin smoke from a hot iron. When you inject, the coating melts and clears first on the hot part.",
            "**Isopropyl alcohol**: wipe a thin film over the area. It dries first on the hot part.",
            "**Freeze spray**: spray the area until a light frost forms. The frost melts first on the hot part.",
          ],
        },
        {
          p: "If the rail runs under a metal shield, you may have to take the shield off first. Plan that with the boardview before you heat anything. See [tracing under shields with layers and the board photo](/blog/trace-under-shields-layers-board-photo/).",
        },
        {
          note: "Take extra care when the rail feeds the main processor, the memory or the power chip directly. These parts cost the most and are the easiest to damage. Stay at or below the rail's normal voltage and keep each burst short.",
        },
      ],
    },
    {
      h: "Confirm the faulty part before you replace anything",
      body: [
        { p: "A warm part is a strong suspect, not proof. Confirm it." },
        {
          ol: [
            "Remove the suspect part.",
            "Measure the rail again in diode mode, with the same probes held the same way.",
            "If the reading is back to normal, compared with a known-good board or the reading in Schemax, you have found the short.",
            "If it still reads near 0.000, there is a second fault, or the heat came from a part next to it. Go back to injection.",
          ],
        },
        {
          p: "If the warm spot is a large chip, stop and think before you remove it. Make sure the short is not in a small part right next to it. What you do next depends on the chip and the board.",
        },
        { p: "The whole method at a glance:" },
        {
          table: {
            head: ["Step", "Tool", "What you look for"],
            rows: [
              ["Confirm", "Meter in diode mode", "A reading near 0.000 on the rail"],
              ["List the parts", "Schematic and boardview", "Every part on the rail's net, both sides"],
              ["Look", "Microscope", "Cracks, burn marks, liquid marks"],
              ["Split", "Lift a coil, fuse or 0-ohm resistor", "Which side still reads near 0.000"],
              ["Inject", "DC power supply with current limit", "The part that warms up first"],
              ["Confirm", "Meter, after removing the part", "The rail back to its normal reading"],
            ],
          },
        },
      ],
    },
  ],
  mistakes: [
    "Injecting more than the rail's normal voltage, or injecting with no current limit. This can kill chips that were still good.",
    "Measuring with the battery still connected. Diode and resistance readings mean nothing on a powered board, and you can damage the meter or the board.",
    "Comparing readings taken a different way. Red on ground and black on ground give different numbers, so match the reference you use.",
    "Checking only the top side. A rail often has parts on both sides and under shields, so work from the full net list.",
    "Removing the big chip first. Rule out the small capacitors on the rail before you heat an expensive part.",
  ],
  faq: [
    {
      q: "Can I find a short without a DC power supply?",
      a: "Sometimes. Look for visible damage first, then split the rail by lifting a coil, fuse or 0-ohm resistor and measure each side. Keep splitting until few suspects are left. It is slower than injection, but it needs only a meter and a soldering station.",
    },
    {
      q: "What voltage should I inject?",
      a: "At or below the rail's normal voltage, never above it. Find that voltage in the schematic. Start lower than normal, set a current limit, and raise the voltage slowly only if nothing warms up.",
    },
    {
      q: "Every point on the rail reads the same. How do I find the location?",
      a: "That is normal: one net reads the same everywhere. Diode mode confirms the short. Splitting the rail or injecting voltage finds the part.",
    },
    {
      q: "Does Schemax show diode readings for every board?",
      a: "No. It shows the expected reading on each pin only on boards that include them. On other boards, compare with a known-good board.",
    },
    {
      q: "Which Schemax plan do I need for this?",
      a: "Either one. Starter (₹99 for 1 month) and Pro (₹999 for 1 year) both include every feature. See [pricing](/pricing/).",
    },
  ],
} satisfies Post;
