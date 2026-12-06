import type { Post } from "../types";

export default {
  slug: "mobile-schematic-kaise-padhe",
  lang: "hi",
  title: "मोबाइल schematic diagram कैसे पढ़ें: पावर रेल, नेट नाम और पेज लिंक",
  seoTitle: "मोबाइल schematic कैसे पढ़ें: पावर रेल और नेट नाम",
  description:
    "मोबाइल schematic पढ़ना सीखें: part designators, VBUS और VBAT जैसी power rails, पेजों को जोड़ने वाले net names, और page links से किसी भी signal को follow करें।",
  cluster: "read",
  date: "2027-02-02",
  cover: "schematic",
  tag: "Schematic पढ़ना",
  alternate: "how-to-read-a-mobile-phone-schematic",
  answer:
    "मोबाइल का schematic कुछ पेजों का सेट होता है, जिसमें board का हर part और हर pin का connection दिखता है। इसे तीन स्टेप में पढ़ें: designator से part पहचानें, net name से power rail को follow करें, और page link से उस net की अगली जगह पर जाएँ। जिन दो pins का net name एक जैसा है, वे आपस में जुड़े हैं, चाहे अलग-अलग पेज पर हों।",
  sections: [
    {
      h: "Phone schematic में पेज-दर-पेज क्या मिलता है",
      body: [
        {
          p: "Schematic connections का drawing है, positions का नहीं। हर part एक symbol है, और lines व net names बताते हैं कि कौन-से pins आपस में जुड़े हैं। Part असली board पर कहाँ बैठा है, यह boardview बताता है, इसलिए ज़्यादातर repair में दोनों चाहिए। देखें [mobile phone boardview explained (English)](/blog/mobile-phone-boardview-explained/)।",
        },
        {
          p: "ज़्यादातर phone schematics circuit को blocks में बाँटते हैं, हर block के एक या ज़्यादा पेज। पहले पेज पर अक्सर index या block diagram होता है, जिसमें लिखा होता है कि कौन-सा block किस पेज पर है। आम blocks:",
        },
        {
          ul: [
            "**Power:** battery connector, PMIC (power management IC, वह chip जो phone के ज़्यादातर supply voltages बनाता है) और उसके outputs।",
            "**Charging:** USB port, charging IC और इनके बीच की lines।",
            "**Processor और memory:** SoC (system on chip, यानी main processor) और उसकी RAM व storage।",
            "**Display, touch और cameras:** ज़्यादातर connectors, filters और इन्हें supply देने वाली rails।",
            "**Audio, sensors, SIM और SD card:** छोटे blocks, अक्सर एक-एक पेज।",
            "**RF:** modem, transceiver, power amplifiers और antenna paths।",
          ],
        },
        {
          p: "कुछ भी trace करने से पहले पेज के कोने में title block पढ़ें। उसमें आमतौर पर board का नाम, revision और page number होता है। इसे अपने हाथ वाले board पर छपे board code से मिलाएँ। Revision match नहीं करता तो part numbers, values और net names तक अलग हो सकते हैं।",
        },
        { note: "हर काम index पेज से शुरू करें, बहुत scrolling बचेगी।" },
      ],
    },
    {
      h: "Part designators, values और pins पढ़ें",
      body: [
        {
          p: "हर part का एक reference designator होता है: एक letter prefix और एक number, जैसे C1203 या U2001। Letters से part का type पता चलता है, और यही designator boardview पर भी दिखता है।",
        },
        {
          table: {
            head: ["Prefix", "Part", "क्या मिलेगा"],
            rows: [
              ["R", "Resistor", "Ohms में value, जैसे 10K या 100R।"],
              ["C", "Capacitor", "Value जैसे 1UF या 100NF। कई capacitors power rails को filter करते हैं।"],
              ["L", "Inductor (coil)", "PMIC के पास बड़ा inductor आमतौर पर switching regulator के output का होता है।"],
              ["U", "IC (chip)", "PMIC, charging IC, SoC, memory, amplifiers, sensors।"],
              ["D", "Diode", "Connector lines पर लगे TVS और ESD protection diodes भी।"],
              ["Q", "Transistor या MOSFET", "Load switches और drivers।"],
              ["J", "Connector", "Battery, display, camera, USB port, board-to-board।"],
              ["FL", "Filter", "Display और camera lines के EMI filters, और RF filters।"],
              ["Y", "Crystal या oscillator", "SoC, PMIC या RF section का clock source।"],
            ],
          },
        },
        {
          p: "Designator के पास आमतौर पर value होती है, और अक्सर 0201 या 0402 जैसा size code भी। जिन parts पर **NC**, **NF** या **DNP** लिखा है, वे board पर लगे नहीं होते। एक schematic अक्सर board के कई variants कवर करता है, इसलिए पेज पर बना हर part आपके board पर हो, यह ज़रूरी नहीं।",
        },
        {
          p: "छोटे chips में pins के number होते हैं। बड़े BGA chips (SoC, PMIC और memory solder balls की grid पर बैठते हैं) में ball names होते हैं: एक row letter और एक column number, जैसे A1 या K12। बड़ा chip आमतौर पर कई symbol टुकड़ों में बँटा होता है, हर function का एक, इसलिए एक ही U number कई पेजों पर दिख सकता है।",
        },
        {
          p: "Test points पर आमतौर पर **TP** prefix होता है। ये खाली pads हैं, ताकि आप signal पर probe लगा सकें। Trace वाले net पर test point मिले तो नोट कर लें: अक्सर measure करने की सबसे आसान जगह वही है।",
        },
      ],
    },
    {
      h: "Power rail को source से load तक follow करें",
      body: [
        {
          p: "Power rail वह net है जिस पर supply voltage आता है। Bench पर आने वाले ज़्यादातर faults, जैसे dead phone, no charging या short, किसी एक rail से शुरू होते हैं। Rail के नाम से अक्सर voltage, source या दोनों पता चलते हैं। नीचे आम patterns हैं; आपके schematic में दूसरे नाम हो सकते हैं।",
        },
        {
          table: {
            head: ["नाम या prefix", "आमतौर पर मतलब"],
            rows: [
              ["VBUS", "USB port से आने वाला input: normal charger से 5 V, कुछ fast chargers के साथ ज़्यादा।"],
              ["VBAT", "Battery voltage, सीधे battery connector से।"],
              ["VSYS", "Main system rail, जिस पर PMIC और बड़े loads चलते हैं। कुछ कंपनियाँ इसका अपना नाम रखती हैं, जैसे VPH_PWR या PP_VDD_MAIN।"],
              ["PP_ prefix", "Power rail। कुछ schematics हर rail का नाम PP से शुरू करते हैं, जैसे 1.8 V rail के लिए PP1V8।"],
              ["VDD_ और VCC_", "Supply rail या किसी chip का supply pin। बाकी नाम से अक्सर block पता चलता है, जैसे VDD_CAM या VCC_LCD (उदाहरण के नाम)।"],
              ["1V8, 1P8, 2V8", "नाम के अंदर लिखा voltage। V या P decimal point की जगह है: 1V8 और 1P8 दोनों का मतलब 1.8 V।"],
            ],
          },
        },
        { p: "नाम बदल जाएँ, फिर भी ज़्यादातर phones में power path इसी तरह चलता है:" },
        {
          ol: [
            "VBUS USB port पर आता है, आमतौर पर किसी protection part से होकर, जैसे TVS diode या over-voltage protection IC।",
            "Charging IC, VBUS से battery को charging current देता है और main system rail को feed करता है।",
            "VBAT और system rail से PMIC को supply मिलती है।",
            "PMIC कई छोटी rails बनाता है: भारी loads के लिए bucks (switching regulators, जिनके output पर inductor होता है) और हल्के loads के लिए LDOs (linear regulators)।",
            "हर rail अपने loads तक जाती है: SoC, memory, display, cameras और sensors।",
          ],
        },
        {
          p: "Rail trace करने के लिए उसका exact नाम search करें और उसके सारे पेज list करें। Hits को तीन groups में बाँटें: rail कहाँ बनती है (source), उसे कौन on करता है (enable signal, जिसके नाम के अंत में अक्सर _EN होता है), और उसे कौन use करता है (loads)। Source आमतौर पर PMIC का कोई pin, inductor या load switch होता है। Rail पर लगे filter capacitors measure करने की सबसे आसान जगह हैं।",
        },
        { note: "Rail के नाम हर brand में एक जैसे नहीं होते। Table से pattern समझें, फिर हर नाम अपने schematic पर confirm करें।" },
      ],
    },
    {
      h: "Net names और page links से पेज पार करें",
      body: [
        {
          p: "Net एक electrical connection है: वे सारे pins और wires जो आपस में जुड़े हैं। Schematic पर असली link net name ही है। जिन दो pins पर एक ही net name लिखा है, वे जुड़े हैं, चाहे एक पेज 3 पर हो और दूसरा पेज 27 पर। पेजों के बीच खींची हुई line कम ही दिखेगी; जोड़ने का काम नाम करता है।",
        },
        {
          p: "कई schematics में line के अंत पर off-page connector भी होता है: flag या arrow जैसी shape, जिसके अंदर net name और बगल में page reference लिखा होता है। Reference बताता है कि net आगे कहाँ जाता है। Format अलग-अलग होते हैं: सिर्फ़ page number, या page और zone, जैसे 12C4 यानी पेज 12, zone C4 (उदाहरण)।",
        },
        {
          p: "Zones नक्शे की grid जैसे हैं। पेज के किनारे पर ऊपर से नीचे letters होते हैं और ऊपर बाएँ से दाएँ numbers। C4 यानी row C, column 4। उस पेज पर जाकर उस खाने में देखें।",
        },
        { h3: "Signal names से और क्या पता चलता है" },
        {
          ul: [
            "**अंत में _N, _L या _B**, या नाम के ऊपर line, का मतलब आमतौर पर active low होता है: signal तब काम करता है जब उसे 0 V पर खींचा जाए, जैसे RESET_N।",
            "**_P और _N की जोड़ी** differential lines होती हैं जो साथ-साथ चलती हैं, जैसे USB data या MIPI display और camera lanes।",
            "**SCL और SDA** एक I2C bus है: एक clock और एक data line, जिसे कई chips share करते हैं, इसलिए यह नाम कई पेजों पर मिलता है।",
            "**अंत में _EN** enable को दिखाता है: वह signal जो किसी regulator या load switch को on करता है।",
            "**अंत में _CONN या _CON** अक्सर net का connector वाला हिस्सा दिखाता है, filter या protection part के बाद।",
          ],
        },
        {
          p: "यहीं बहुत लोग अटकते हैं। Signal अक्सर series resistor, ferrite bead या filter से होकर जाता है, और उस part के दोनों तरफ़ अलग नाम वाले अलग net होते हैं। Trace ख़त्म होता लगे तो part के दूसरे pin का नाम follow करें।",
        },
      ],
    },
    {
      h: "उदाहरण: 1.8 V camera rail follow करना",
      body: [
        { p: "पूरा तरीका एक generic उदाहरण पर: नाम सिर्फ़ उदाहरण हैं, किसी असली model के नहीं।" },
        {
          ol: [
            "Camera detect नहीं हो रहा। Camera connector वाले पेज पर आपको VDD_CAM_1V8 net पर एक supply pin मिलता है।",
            "आप VDD_CAM_1V8 search करते हैं। Hits आते हैं: connector वाला पेज, connector के पास दो filter capacitors, और PMIC वाला पेज।",
            "PMIC वाले पेज पर net एक LDO output pin से निकलता है। आप PMIC का designator और उस LDO का enable signal (अगर बना हो) नोट करते हैं।",
            "आप net पर लगे दोनों capacitors नोट करते हैं। Board पर यही आपके measuring points हैं।",
            "Boardview पर इनमें से एक capacitor ढूँढकर measure करते हैं। Phone on करके voltage check करते हैं। Phone off करके और battery disconnect करके ground के साथ diode-mode reading लेते हैं।",
          ],
        },
        {
          p: "यहीं रुकें। Measurement बताता है कि rail missing है, low है या ground से short। आगे का काम आपके सामने वाले board पर निर्भर है। Short rail के लिए पढ़ें [how to find a short on a phone motherboard (English)](/blog/how-to-find-a-short-on-a-phone-motherboard/)। Reading को समझने के लिए पढ़ें [diode-mode readings on a phone motherboard (English)](/blog/diode-mode-readings-phone-motherboard/)।",
        },
        {
          note: "Safety: diode-mode और resistance readings सिर्फ़ तब लें जब board power off हो और battery disconnect हो। Powered rail पर reading गलत आती है और meter या board ख़राब हो सकता है।",
        },
      ],
    },
    {
      h: "Schemax में schematic जल्दी पढ़ें",
      body: [
        {
          p: "Schemax अपनी cloud library से schematics खोलता है, जो brand और model के हिसाब से organised है। Buttons के नाम वैसे ही लिखे हैं जैसे English app में दिखते हैं:",
        },
        {
          ul: [
            "**Find in schematic** box में net या part का नाम लिखें। पेज पर हर hit highlight हो जाता है।",
            "**Occurrences panel** में हर hit की list मिलती है। किसी hit पर click करके सीधे वहाँ पहुँचें। Rail को source, enable और loads में बाँटने का यह सबसे तेज़ तरीका है।",
            "**Whole word** on करें तो सिर्फ़ पूरा नाम match होता है, यानी R12 search करने पर R120 और R1201 पर नहीं रुकेगा। Off करें तो वे सारे नाम मिलेंगे जिनमें आपका text है।",
            "Page reference follow करने के लिए page box और previous/next page buttons इस्तेमाल करें। पेज टेढ़ा बना हो तो rotate करें, और भरे हुए हिस्सों पर zoom करें।",
            "Tab row में **Layout → PDF + PCB** चुनें, schematic और board साथ-साथ खुल जाएँगे। एक view में net या part के नाम पर double-click करें, दूसरा view उसे highlight कर देगा। दोनों files में नाम अलग हो तो right-click करके **Find Net** या **Find Component** इस्तेमाल करें।",
          ],
        },
        {
          p: "Side-by-side का पूरा तरीका [schematic to board cross-search (English)](/blog/schematic-to-board-cross-search/) में है।",
        },
      ],
    },
  ],
  mistakes: [
    "दूसरे board revision का schematic इस्तेमाल करना। किसी net name या part number पर भरोसा करने से पहले board का code title block से मिलाएँ।",
    "Resistor, bead या filter पर ख़त्म होते net को dead end मान लेना। वह दूसरे pin पर नए नाम से आगे चलता है।",
    "यह मान लेना कि rail का नाम हर brand में एक ही चीज़ है। Source अपने schematic पर confirm करें।",
    "Battery लगी रहते हुए diode-mode या resistance reading लेना। पहले board power off करें और battery disconnect करें।",
    "NC या DNP वाले parts board पर ढूँढना। वे schematic पर बने हैं, पर लगे नहीं होते।",
  ],
  faq: [
    {
      q: "क्या एक जैसे net name वाले दो pins हमेशा जुड़े होते हैं?",
      a: "एक ही schematic में, हाँ। नाम एक है तो net एक है, pin चाहे किसी भी पेज पर हो। अलग schematics के नाम आपस में नहीं जुड़ते, इसलिए दो models की files न मिलाएँ।",
    },
    {
      q: "Net name में 1V8 या 1P8 का क्या मतलब है?",
      a: "यह rail का voltage है। V या P decimal point की जगह है, इसलिए दोनों का मतलब 1.8 V है।",
    },
    {
      q: "Schematic वाला part board पर क्यों नहीं मिल रहा?",
      a: "हो सकता है वह NC या DNP हो, यानी लगा ही न हो, किसी दूसरे board variant का हो, या board की दूसरी side पर हो। पहले revision check करें, फिर board flip करें।",
    },
    {
      q: "क्या schematic और boardview एक ही चीज़ हैं?",
      a: "नहीं। Schematic connections और values दिखाता है; boardview दिखाता है कि हर part और pin असली board पर कहाँ है। ज़्यादातर repair में दोनों साथ-साथ चाहिए।",
    },
  ],
} satisfies Post;
