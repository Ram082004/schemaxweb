import D01Shelves from "./D01Shelves";
import D02Phones from "./D02Phones";
import D03BoardMap from "./D03BoardMap";
import D04Directory from "./D04Directory";
import D05Ticker from "./D05Ticker";
import D06Pinboard from "./D06Pinboard";
import D07BrandTiles from "./D07BrandTiles";
import D08DailyLog from "./D08DailyLog";
import D09Search from "./D09Search";
import D10ZigZag from "./D10ZigZag";
import D11Newsroom from "./D11Newsroom";

export const DESIGNS = [
  { id: 1, name: "Brand shelves", desc: "A featured post, then one sideways-scrolling rail per group, like a streaming app.", C: D01Shelves },
  { id: 2, name: "Phone frames", desc: "Every post shown on a phone screen, in a staggered grid.", C: D02Phones },
  { id: 3, name: "Board map", desc: "Posts placed as parts on a PCB. Hover a part to see the post. Parts list below.", C: D03BoardMap },
  { id: 4, name: "A–Z brand directory", desc: "Sticky brand index with counts on the left, each brand's posts on the right.", C: D04Directory },
  { id: 5, name: "Headline + ticker", desc: "Dark lead story, a scrolling ‘new boards’ ticker, a news grid and a most-read list.", C: D05Ticker },
  { id: 6, name: "Pinboard", desc: "Photo cards pinned on a repair-bench mat. They straighten up on hover.", C: D06Pinboard },
  { id: 7, name: "Brand tiles", desc: "Pick a brand tile first, and its posts appear below.", C: D07BrandTiles },
  { id: 8, name: "Daily log", desc: "Posts grouped by day like a changelog, with a week strip to jump between days.", C: D08DailyLog },
  { id: 9, name: "Search first", desc: "A big command-palette search with filters, live results and keyboard control.", C: D09Search },
  { id: 10, name: "Zig-zag rows", desc: "Full-width alternating rows with slanted images and big outline numbers.", C: D10ZigZag },
  { id: 11, name: "Newsroom A–Z", desc: "Designs 4 + 5 merged: headline, ticker and live list on top; A–Z bar, brand desks with a sticky rail and a most-read column below.", C: D11Newsroom },
];
