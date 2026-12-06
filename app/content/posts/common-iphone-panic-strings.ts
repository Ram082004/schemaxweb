import type { Post } from "../types";

export default {
  slug: "common-iphone-panic-strings",
  lang: "en",
  title: "Common iPhone panic strings and what they point to",
  description:
    "What common iPhone panic strings point to: thermalmonitord missing sensors, i2c errors, AOP, SMC and SEP panics, storage and baseband lines, and what to check.",
  cluster: "panic",
  date: "2027-01-20",
  cover: "phone",
  tag: "Panic strings",
  answer:
    "Most panic logs technicians see fall into a few families: thermalmonitord watchdog timeouts with a missing sensor(s) list, i2c bus errors, AOP, SMC and SEP panics, storage (ANS or NAND) panics and lines that name the baseband. Each family points to an area of the board to check next, not to a part to replace. Confirm it with several logs and the schematic for that exact model.",
  sections: [
    {
      h: "How to use this list",
      body: [
        {
          p: "This guide follows [iPhone panic logs explained](/blog/iphone-panic-logs-explained/), which shows where to find the logs and how to read the panicString. Three rules apply to every line below:",
        },
        {
          ul: [
            "**Look for repeats.** One log is a moment; the same line in three or four logs is a pattern.",
            "**Match the model.** Sensor names, bus numbers and channels change between models. Check them on the schematic for the exact model, found from the product code in the log.",
            "**Stop at the measurement.** A line tells you where to measure first. The meter tells you what is wrong.",
          ],
        },
        {
          table: {
            head: ["Line in the log", "What it points to", "Check next"],
            rows: [
              ["Watchdog timeout from thermalmonitord, with missing sensor(s)", "A sensor that did not answer", "That sensor's flex, connector and lines"],
              ["Watchdog timeout naming another process", "Often software", "iOS history; a restore after a backup"],
              ["i2c error with a bus number", "A chip on that bus, or the bus lines", "Parts on that bus; SDA and SCL lines and pull-ups"],
              ["AOP panic", "Something the always-on processor manages", "The device or channel named in the line"],
              ["SMC panic", "A sensor group the SMC watches", "The sensor array and code named"],
              ["SEP panic", "The Secure Enclave or its links", "Board history first; take extra care"],
              ["ANS or NAND lines", "Storage", "The NAND chip and its lines"],
              ["Baseband lines", "The modem section", "Baseband rails and links"],
            ],
          },
        },
      ],
    },
    {
      h: "Watchdog timeouts and the missing sensor(s) list",
      body: [
        {
          p: "A pattern technicians see often reads **userspace watchdog timeout: no successful checkins from com.apple.thermalmonitord**. A **watchdog** is a timer that restarts the phone when an important process stops reporting. **thermalmonitord** is the iOS process that reads temperature and other sensors. If a sensor it expects does not answer, the process stalls, the watchdog runs out and the phone restarts.",
        },
        {
          p: "These logs usually include a **missing sensor(s)** list, and that list is the clue. Names such as mic1, mic2, PRS0 or TG0B are short codes for sensors. Which flex cable or chip each one sits on **differs by model**, so never borrow a map from another phone; search the name in the schematic for the exact model. On many models these sensors sit on flex cables, so the flex, its board connector and the lines to the processor are the usual first checks.",
        },
        {
          p: "If the watchdog line names a different process, such as SpringBoard, the cause is more often software. iFixit's wiki suggests a backup and restore in that case before any board work.",
        },
      ],
    },
    {
      h: "i2c errors",
      body: [
        {
          p: "**I2C** is a two-wire bus the processor uses to talk to small chips. One wire carries a clock (SCL) and the other carries data (SDA). Several chips share one bus, and each bus has a number. An i2c panic names the bus that failed.",
        },
        {
          p: "Which chips sit on which bus changes by model, so use the schematic to find the parts on that bus, as iFixit's wiki also advises. Then check:",
        },
        {
          ul: [
            "the chips on that bus, and any flex cable or connector the bus passes through",
            "the SDA and SCL lines in diode mode, compared with a good board",
            "the pull-up resistors and the rail that feeds them, because an I2C line does not work without its pull-up",
          ],
        },
      ],
    },
    {
      h: "AOP, SMC and SEP panics",
      body: [
        {
          p: "These are small processors that work beside the main CPU. A panic from one says it lost contact with something it manages.",
        },
        {
          ul: [
            "**AOP (Always-On Processor)** keeps running while the phone sleeps and handles low-power jobs such as watching sensors. An AOP panic usually names the device or channel it lost. Search that name in the schematic to find the flex or chip behind it.",
            "**SMC** looks after power and sensor management. An SMC panic often says an assertion failed and lists a sensor array with a code. iFixit's wiki points to the named sensor array as the place to start.",
            "**SEP (Secure Enclave Processor)** holds security keys and works with Face ID and Touch ID. iFixit warns that SEP data is unique and cannot be recreated, so avoid any work that could damage it until you are sure of the cause.",
          ],
        },
      ],
    },
    {
      h: "Storage (ANS and NAND) and baseband lines",
      body: [
        {
          p: "**ANS** is Apple's storage controller, and the **NAND** is the chip that holds the phone's data. Lines that name ANS or NAND point to the storage chip or the lines between it and the processor; iFixit links ANS2 panics to exactly that area. Work here needs microsoldering and a programmer, so be sure before you start, and tell the customer their data is at risk.",
        },
        {
          p: "**Baseband** lines point to the modem section: the baseband processor that handles calls and mobile data, its power supply and its link with the main processor. Check its rails and those links on the schematic before you suspect the chip itself. iFixit's wiki does not cover this family, so trust your measurements more than any list.",
        },
      ],
    },
    {
      h: "When the string changes every time",
      body: [
        {
          p: "Sometimes each log shows a different line: an i2c error today, an AOP panic tomorrow. That usually means the cause is shared by many parts, not any single one.",
        },
        {
          ul: [
            "**Power.** A weak or noisy rail upsets many chips at once. Check the main rails before you chase one part.",
            "**Liquid or physical damage** across an area of the board.",
            "**A connector or flex** that carries several signals together.",
            "**Software**, especially if the panics began after an update.",
          ],
        },
        {
          p: "To check the board, open the model's schematic and board in Schemax, search for the item the log names, and double-click it to find it on the board with [cross-search](/blog/schematic-to-board-cross-search/). **Panic Checker** on the Home tab also shows what a pasted log or code points to. Then measure, as our [diode mode guide](/blog/diode-mode-readings-phone-motherboard/) shows.",
        },
      ],
    },
  ],
  mistakes: [
    "Using a missing-sensor map made for another iPhone model.",
    "Acting on a single log when the other logs on the phone show different lines.",
    "Jumping to NAND or SEP work before checking power, connectors and flex cables.",
    "Ignoring a software cause when the watchdog line names a process such as SpringBoard.",
  ],
  faq: [
    {
      q: "What does “missing sensor(s)” mean?",
      a: "thermalmonitord expected an answer from those sensors and did not get one. Find each name in the schematic for that model to see where it connects.",
    },
    {
      q: "Is mic1 the same part on every iPhone?",
      a: "No. Sensor names and where they sit change between models. Always check the schematic for the exact model.",
    },
    {
      q: "Can a flex cable cause an i2c panic?",
      a: "Yes. If the bus runs through a flex cable or its connector, damage there can stop a chip from answering.",
    },
  ],
  sources: [
    { label: "iFixit: iPhone Kernel Panics (wiki)", url: "https://www.ifixit.com/Wiki/iPhone_Kernel_Panics" },
  ],
} satisfies Post;
