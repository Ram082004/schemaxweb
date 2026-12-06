import type { Post } from "../types";

export default {
  slug: "iphone-panic-logs-explained",
  lang: "en",
  title: "iPhone panic logs explained: where to find them and how to read them",
  seoTitle: "iPhone panic logs explained: where to find and read them",
  description:
    "Find iPhone panic logs in Analytics Data, read the panicString, compare several logs and use what they point to as a clue for where to measure on the board.",
  cluster: "panic",
  pillar: true,
  date: "2027-01-14",
  cover: "phone",
  tag: "Panic logs",
  answer:
    "When iOS meets an error it cannot recover from, the iPhone restarts and saves a panic log. Open Settings → Privacy & Security → Analytics & Improvements → Analytics Data and look for files whose names start with “panic-full” and the date. Read the panicString near the top, compare it across several logs, and use it as a clue for where to measure next, never as the final answer.",
  sections: [
    {
      h: "What a panic log is and why it matters at the bench",
      body: [
        {
          p: "The **kernel** is the core of iOS. It controls memory, power, storage and the way the processor talks to every chip on the board. When the kernel meets an error it cannot handle, it stops everything, writes a report and restarts the phone. That stop is a **kernel panic**, and the report is the **panic log**.",
        },
        {
          p: "Panic logs matter to a technician because many board faults show up as panics first. A phone that restarts at random, restarts every few minutes, or restarts when one function is used can leave a trail of panic logs. Each one records what the system was waiting for when it gave up.",
        },
        {
          p: "But a log only tells you what the software saw. It cannot see the board. iFixit puts it plainly: “A panic log is a clue, and nothing more.” This guide shows how to find that clue, read it, and turn it into a measurement.",
        },
      ],
    },
    {
      h: "Where to find panic logs on the iPhone",
      body: [
        {
          ol: [
            "Open **Settings** and tap **Privacy & Security**. On older iOS versions this menu is called **Privacy**.",
            "Scroll to the bottom and tap **Analytics & Improvements**.",
            "Tap **Analytics Data**. You will see a long list of files in alphabetical order.",
            "Scroll to the files whose names start with **panic-full**, followed by the date and time, for example panic-full-2026-12-02-104512.0002.ips.",
            "Tap a file to open it. Use the share button to send it to yourself, save it to Files or copy the text, so you can read it on your PC.",
          ],
        },
        {
          p: "The same list holds other reports, such as JetsamEvent files (memory reports) and crash reports from single apps. Those are not kernel panics. For board work, the panic-full files are the ones that matter.",
        },
        {
          p: "Because the date is part of the file name, the panic-full files line up from oldest to newest. Note the date of each one. If the phone was repaired before, logs from before that repair can describe a fault that is already gone, so start with the newest.",
        },
        {
          note: "The phone has to start far enough for you to open Settings. If it restarts before the home screen, or does not boot at all, there may be no log you can reach this way. A boot log over a serial line can help there: see [UART Terminal basics](/blog/uart-terminal-boot-log-basics/).",
        },
      ],
    },
    {
      h: "The parts of a panic log that matter",
      body: [
        {
          p: "A panic log looks like a wall of text, but its layout is simple. It is two blocks of JSON, a plain-text format of names and values. The first line is a short header. Everything after it is the body. You only need a few fields.",
        },
        {
          table: {
            head: ["Field", "Where", "What it tells you"],
            rows: [
              ["bug_type", "Header", "The kind of report. 210 means a kernel panic; other numbers are other kinds of report."],
              ["timestamp", "Header", "When the panic happened. Use it to put several logs in order."],
              ["os_version and build", "Header and body", "The iOS version and build. Panics that began right after an update may be software."],
              ["product", "Body", "Apple's model code, such as iPhone14,3 (the iPhone 13 Pro Max). It tells you which schematic to open."],
              ["panicString", "Body", "The panic text itself. Its first lines say what failed. This is the part you read."],
            ],
          },
        },
        {
          p: "The product code matters more than it seems. Apple's codes do not match the names on the box, and phones that look alike can have different boards. Confirm the model from the code before you pick a schematic.",
        },
        {
          p: "Most of the rest of the file records what each processor core and each process was doing at the moment of the panic. Apple's engineers use that part. At the bench you can usually skip it.",
        },
      ],
    },
    {
      h: "How to read the panicString, step by step",
      body: [
        {
          p: "The panicString starts with a line like **panic(cpu 0 caller 0x…):** followed by the reason. Read it in this order:",
        },
        {
          ol: [
            "**Skip the cpu number.** “cpu 0” or “cpu 3” only says which processor core reported the panic. It does not mean the CPU is faulty.",
            "**Find the subsystem.** Look for the name of the iOS process or the chip that complained, such as thermalmonitord, i2c, AOP, SMC, SEP, ANS or baseband. Our guide to [common iPhone panic strings](/blog/common-iphone-panic-strings/) explains what each one points to.",
            "**Find the named item.** Many panics name something specific: a missing sensor, a bus number, a channel or a code. Copy it exactly, with its capital letters and numbers.",
            "**Note the model and iOS version** from the product and build fields.",
            "**Repeat for every panic-full file** on the phone and put the results side by side.",
          ],
        },
        { h3: "An example" },
        {
          p: "A pattern technicians see often starts with **userspace watchdog timeout: no successful checkins from com.apple.thermalmonitord**. Read it in parts. A **watchdog** is a timer that checks whether important processes are still working. **thermalmonitord** is the iOS process that reads temperature and other sensors. So the line says: the sensor-reading process stopped reporting, and the watchdog restarted the phone.",
        },
        {
          p: "Further down, logs of this kind often add a **missing sensor(s)** list. That list is the real clue, because it names the sensors that did not answer. Names such as mic1, mic2, PRS0 or TG0B are short codes. What each one means, and which flex cable or chip it sits on, **differs from model to model**. Do not use a list made for another model. Open the schematic for the exact model and search for the name.",
        },
      ],
    },
    {
      h: "Compare several logs before you decide",
      body: [
        { p: "One log is a single moment. Several logs show a pattern, and the pattern is what you act on." },
        {
          ul: [
            "**The same line in every log**, such as the same missing sensor each time, points to one area. That is the strongest clue a panic log can give.",
            "**Different lines each time** point to something shared: a power problem, liquid damage that touches several areas, a loose or damaged connector, or software. Check those basics before you chase any single part.",
            "**Panics that began after an iOS update or restore**, with no drop or liquid in the phone's history, can be software. A clean restore is a fair test before board work, as long as the customer has a backup.",
            "**A watchdog line that names a process other than thermalmonitord**, such as SpringBoard, is more often software than hardware. iFixit's wiki suggests a backup and restore for that case.",
          ],
        },
        {
          p: "Ask the customer about the phone's history too. Earlier screen, battery or charging port work, and non-genuine parts, all change how you read a log. A missing sensor on a flex cable that was just replaced is a very different case from one on a phone that was never opened.",
        },
        {
          p: "Keep iFixit's other warning in mind: reading panic logs “is not an exact science”, and the same panic string can have different causes on different phones. That is why the next step is always a measurement.",
        },
      ],
    },
    {
      h: "From the log to the board in Schemax",
      body: [
        { p: "Once you have a repeating line and a named item, move from the log to the board." },
        {
          ol: [
            "**Check the line.** Open the **Home** tab and choose **Panic Checker**. Paste the full panic log, or type a code or keyword from it, such as a sensor name, and run the check. It shows what that line points to.",
            "**Open the right files.** Find the model in the Library and open its schematic and its board side by side.",
            "**Find the named item in the schematic.** Search for the sensor, bus or net name from the log. Note which connector, flex or chip it sits on and which power rail feeds it.",
            "**Jump to the board.** Double-click the net or part to find it on the board with [schematic-to-board cross-search](/blog/schematic-to-board-cross-search/).",
            "**Measure.** With the board unpowered, take diode-mode readings on the connector pins or lines and compare them with a known good board. Our guide to [diode mode readings](/blog/diode-mode-readings-phone-motherboard/) explains how.",
          ],
        },
        {
          p: "Then stop and think. A bad reading on the line the log named is evidence. A good reading means the fault may sit at the other end, in the flex cable or the sensor itself. Either way, the log has done its job: it told you where to put your probes first.",
        },
      ],
    },
  ],
  mistakes: [
    "Reading one panic log and replacing a part straight away. Compare several logs first, and measure before you replace anything.",
    "Reading “panic(cpu 0 …)” as a CPU fault. The cpu number only says which processor core reported the panic.",
    "Using a missing-sensor list made for another iPhone model. Sensor names and where they sit change between models.",
    "Mixing old and new logs. Logs from before an earlier repair can describe a fault that is already fixed.",
    "Treating JetsamEvent files and app crash reports as panics. Only the panic-full files are kernel panics.",
  ],
  faq: [
    {
      q: "Do I need a computer to read an iPhone panic log?",
      a: "No. You can open it on the phone under Analytics Data. A computer only makes it easier to read, search and keep.",
    },
    {
      q: "Why can't I find any panic-full files?",
      a: "The restarts may not be kernel panics. A phone that loses power suddenly, from a battery or supply fault, has no chance to write one. The phone also has to boot far enough for you to open Settings.",
    },
    {
      q: "What does bug_type 210 mean?",
      a: "It marks the report as a kernel panic. Other bug_type numbers are other kinds of report.",
    },
    {
      q: "Does a panic log tell me which part to replace?",
      a: "No. It tells you which area to check first. Confirm the fault with the schematic, the board and your meter before you replace anything.",
    },
    {
      q: "Can Panic Checker read the whole log?",
      a: "Yes. On the Home tab, paste the full log into Panic Checker, or type just a code or keyword from it.",
    },
  ],
  sources: [
    { label: "iFixit: iPhone Kernel Panics (wiki)", url: "https://www.ifixit.com/Wiki/iPhone_Kernel_Panics" },
  ],
} satisfies Post;
