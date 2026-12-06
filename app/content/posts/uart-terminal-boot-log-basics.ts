import type { Post } from "../types";

export default {
  slug: "uart-terminal-boot-log-basics",
  lang: "en",
  title: "UART Terminal basics: reading a phone's boot log",
  description:
    "Read a phone's boot log over UART: wire TX, RX and GND safely, match the logic level and baud rate, then view, search and save it in Schemax's UART Terminal.",
  cluster: "panic",
  date: "2027-02-26",
  cover: "uart",
  tag: "UART basics",
  answer:
    "UART is a simple serial line that a phone's processor can use to print messages while it starts. Connect a USB-to-UART adapter at the board's logic level (board TX to adapter RX, board RX to adapter TX, GND to GND), then open UART Terminal on Schemax's left tool rail, pick the COM port and baud rate (115200 is the usual start) and press Connect. The last lines before the log stops show which stage of start-up failed.",
  sections: [
    {
      h: "What UART is and what a boot log shows",
      body: [
        {
          p: "**UART** (universal asynchronous receiver-transmitter) sends data one bit at a time over a single wire, with no clock wire. A basic link needs three connections: **TX** (transmit), **RX** (receive) and **GND** (ground). Both ends must agree on the speed, called the **baud rate**, in bits per second.",
        },
        {
          p: "Many phone processors use a UART as a debug port. While the phone starts, each stage prints messages to it: the first boot loader, then the main boot loader, then the operating system's kernel. That stream is the **boot log**. When a phone hangs on the logo or restarts during start-up, the boot log often shows the last step that worked and the first one that failed.",
        },
        {
          p: "Not every phone gives you this. Some boards have UART test points in the schematic; others need special cables, and some production firmware prints very little. Search the schematic for nets with UART, TX, RX or DEBUG in their names.",
        },
      ],
    },
    {
      h: "What you need before you start",
      body: [
        {
          ul: [
            "**A USB-to-UART adapter.** Common ones use chips such as CH340, CP2102 or FT232. Install its driver so Windows shows it as a COM port.",
            "**The right logic level.** Many phone processors use 1.8 V on their UART pins; some boards use 3.3 V. Most low-cost adapters work at 3.3 V or 5 V. If the levels differ, put a level converter between the adapter and the board.",
            "**Fine wire** and a steady hand for small test points.",
            "**The schematic and boardview** for the exact model, to find the TX, RX and GND points.",
          ],
        },
        {
          note: "Never connect the adapter's VCC (power) pin to the phone. The phone runs from its own battery or bench power supply. Only TX, RX and GND go between them.",
        },
      ],
    },
    {
      h: "Find the points and wire them",
      body: [
        {
          ol: [
            "Find the UART nets in the schematic. Note which one is the phone's TX (data out of the processor) and which is its RX.",
            "Double-click the net to find its test point or pad on the board with [cross-search](/blog/schematic-to-board-cross-search/). If pads and nets are new to you, read [mobile phone boardview explained](/blog/mobile-phone-boardview-explained/) first.",
            "Check the logic level. With the board powered, measure the TX point against ground. An idle UART line rests at its high level, so a steady reading near 1.8 V or 3.3 V usually tells you the level. Power off again before you solder.",
            "Connect **GND to GND** first.",
            "Connect the **phone's TX to the adapter's RX**. That is all you need to read the log.",
            "Only if you need to send commands, connect the **adapter's TX to the phone's RX**, through a level converter if the levels differ.",
          ],
        },
      ],
    },
    {
      h: "Set up UART Terminal in Schemax",
      body: [
        {
          p: "UART Terminal is on the left tool rail. It is a serial monitor: it opens a COM port and shows whatever arrives.",
        },
        {
          ol: [
            "Plug in the adapter and pick it in the **Port** list. If it is missing, press the rescan button beside the list.",
            "Set **Baud** to 115200 to start. You can pick a rate from the list or type any value.",
            "Leave the other settings at 8 data bits, parity None, 1 stop bit and flow control None, unless the board's documents say otherwise. This common setting is called 8N1.",
            "Press **Connect**, then power on or restart the phone and watch the output.",
          ],
        },
        {
          p: "Choose how the output looks. **Text** shows readable text, **Hex** shows the raw bytes, 16 per row, and **Mixed** shows the bytes with readable characters beside them. Turn on **Timestamps** to see when each line arrived and where the phone pauses. **Auto-scroll** follows new output; scroll up to pause it.",
        },
      ],
    },
    {
      h: "Read the boot log",
      body: [
        {
          ul: [
            "**Readable text** means the wiring and the baud rate are right. Read down to where the log stops or starts again.",
            "**Strange characters** usually mean the wrong baud rate. Pick another rate, such as 921600; the change applies to the open port straight away.",
            "**Nothing at all** means no data is arriving. Check GND, the TX and RX crossing and the level. If Hex view shows no bytes either, the point may be wrong or the firmware may keep the port quiet.",
            "**A log that keeps starting from the top** means the phone is restarting. The lines just before each restart are the ones to study.",
          ],
        },
        {
          p: "Use **Find** to search the output for words such as error, fail or panic, or a chip name. Note the last stage that finished and the first message that went wrong, then look that part up in the schematic and measure around it.",
        },
        {
          p: "Some boot loaders accept typed commands. You can send **text** or **hex**, choose the line ending added to text (none, LF, CR or CR+LF), and resend at a set interval in milliseconds with **Repeat**. Do not send commands you do not understand to a customer's phone.",
        },
      ],
    },
    {
      h: "Save the log and compare",
      body: [
        {
          p: "Press **Save** to keep what is on screen as a text file, or turn on **Log to file** before you start to write every line as it arrives. Name each file with the model and date.",
        },
        {
          p: "A saved log from a working phone of the same model is the best thing to compare against: where the two logs part ways is where the fault starts. For iPhones that boot far enough, the panic logs on the phone tell the other half of the story; see [iPhone panic logs explained](/blog/iphone-panic-logs-explained/).",
        },
      ],
    },
  ],
  mistakes: [
    "Connecting TX to TX and RX to RX. The phone's TX goes to the adapter's RX.",
    "Using a 3.3 V or 5 V adapter on 1.8 V pins without a level converter.",
    "Connecting the adapter's VCC pin to the board.",
    "Leaving out the ground wire, which gives no data or random characters.",
    "Giving up after one baud rate. Garbled text usually means the speed is wrong, not the wiring.",
  ],
  faq: [
    {
      q: "Does Schemax come with a UART cable?",
      a: "No. UART Terminal is software. You need your own USB-to-UART adapter and wires.",
    },
    {
      q: "Which baud rate should I try first?",
      a: "Start with 115200. If the text is garbled, try other rates from the list, such as 921600, or type the rate the board uses.",
    },
    {
      q: "Why is no COM port shown?",
      a: "Usually the adapter's driver is missing. Install it, plug the adapter in again and rescan the port list.",
    },
    {
      q: "Can UART help with a phone that shows no power at all?",
      a: "No. The processor has to start running before it can print anything. With no power at all, check the power rails for shorts first.",
    },
  ],
} satisfies Post;
