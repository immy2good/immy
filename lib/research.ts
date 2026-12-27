// Strategy research reports. Each one's numbers come from the edge lab's runs, exported to
// content/research/<slug>.json; its words live in content/research/<slug>.tsx.
export type Report = {
  slug: string;
  title: string;
  short: string;
  date: string;
  summary: string;
  eyebrow: string;
  metrics: { value: string; label: string }[];
};

export const reports: Report[] = [
  {
    slug: "tom-hougaard-live-trades-tested",
    title: "I raced Tom Hougaard's live trades against 200 coin tossers",
    short: "Tom Hougaard's live trades, tested",
    date: "2026-12-26",
    summary:
      "Tom Hougaard posts his trades live and for free, so I copied 2,383 of his entries with his own stops and raced them against 200 random versions of the same trades. He finished 63rd of 201. Then I went through 19,667 posts and six months of his broker screen: the account that went from £10,000 to £40,000, the trades off camera, his habits, and whether he follows his own rules.",
    eyebrow: "Strategy research · a real trader, measured",
    metrics: [
      { value: "2,383", label: "live entries copied" },
      { value: "63rd", label: "of 201, against random entries" },
      { value: "×4", label: "his account on screen in six months" },
    ],
  },
  {
    slug: "gold-fair-value-gap-backtest",
    title: "This gold backtest looked brilliant. Here is what was wrong with it, and how to check yours.",
    short: "The gold backtest that fooled me",
    date: "2026-12-22",
    summary:
      "A fair value gap rule on gold scored t 5.21 in my lab. Then I found 174 trades filled at prices no real order could get, and losing trades skipped because of what happened later. With both faults fixed it scores 0.14. Real examples of each fault, replayed bar by bar, and seven checks to run on your own backtest.",
    eyebrow: "Methods · a backtest gone wrong",
    metrics: [
      { value: "5.21 → 0.14", label: "t-score, before and after" },
      { value: "174", label: "trades no real order could get" },
      { value: "89%", label: "of the profit came from them" },
    ],
  },
  {
    slug: "lab-vs-metatrader-tradingview",
    title: "Beyond the backtest: MetaTrader and TradingView show the profit. My lab shows the proof.",
    short: "The lab next to MetaTrader and TradingView",
    date: "2026-12-21",
    summary:
      "How my research lab tests a trading rule, step by step, set beside the MetaTrader 4 and MetaTrader 5 strategy testers and TradingView's Strategy Tester. The testers replay a rule well, and in several ways better than I do. What they do not do is mark the best result down for how many settings were tried before it. With a live luck simulation, a fill replay inside one bar and a side-by-side table.",
    eyebrow: "Methods · how the lab works",
    metrics: [
      { value: "898,604", label: "settings in the hunt's ledger" },
      { value: "12", label: "rules through the first door" },
      { value: "0", label: "proven for money so far" },
    ],
  },
  {
    slug: "banana-dax-trend-rule",
    title: "58,914 ways to trade the DAX: giving trades room did better",
    short: "Banana on the DAX",
    date: "2026-12-27",
    summary:
      "I tried 58,914 settings of my Banana setup on the 5-minute DAX. A wider first stop, a trail 4 ATR behind, no early profit-taking and mornings only did better in both halves of the years. The best single setting made +159R, but a search this size finds one as good by luck 55 times in 100, so it isn't proven. Replaces an older report whose result did not survive a correction.",
    eyebrow: "Strategy research · my own EA",
    metrics: [
      { value: "58,914", label: "settings tried" },
      { value: "+159R", label: "the best one, over 970 trades: not proven" },
      { value: "55 in 100", label: "how often luck does as well" },
    ],
  },
  {
    slug: "published-strategies-replicated",
    title: "Six published trading strategies, replicated: the figures were real, the edge wasn't",
    short: "Six published strategies, replicated",
    date: "2026-12-13",
    summary:
      "A VWAP paper, three daily index classics, a Bitcoin overnight rule and an AI contest winner, each rebuilt from its own rules and tested at real broker costs against random trades. Most of the published figures came out right, but none of the six is clear of luck after costs. Corrected on 27 December 2026: the VWAP rule, first reported at +278%, loses about 21% once the spread is charged in points. The contest's best leg, read once on sealed months, made almost nothing.",
    eyebrow: "Strategy research · published claims replicated",
    metrics: [
      { value: "0 of 6", label: "replicated" },
      { value: "−21%", label: "VWAP trend after the spread, corrected" },
      { value: "t 0.43", label: "EURUSD mornings on sealed months" },
    ],
  },
  {
    slug: "hougaard-school-run-tested",
    title: "Tom Hougaard's School Run, tested: 562 variations, no edge",
    short: "Tom Hougaard's School Run, tested",
    date: "2026-11-25",
    summary:
      "The breakout rules a well-known DAX trader publishes, tested with his stops, his overnight-range filter, his rule for adding to winners and 480 exits he never gives, on ten years of tick data at Pepperstone's real spread. None has an edge. An early pass in this report was a fill bug in my backtest; corrected, it makes about nothing, and the best exit made nothing on four unseen years.",
    eyebrow: "Strategy research · trader rules tested",
    metrics: [
      { value: "562", label: "variations tested" },
      { value: "0", label: "passed, with real fills" },
      { value: "−0.02R", label: "the best exit on 2023 to 2026" },
    ],
  },
  {
    slug: "scalping-strategies-tested",
    title: "Scalping the DAX: 21 tries, no edge after costs",
    short: "Scalping the DAX, tested",
    date: "2026-11-22",
    summary:
      "Four fades of the DAX's busiest moments, a published flow after the US close, a seasonal procedure and two machine-learning models, on ten years of five-minute bars at Pepperstone's real spread. Every rule was written down first and the last two years kept aside. None earned its spread: the best idea made 3 points a trade before costs and still fell short of the bar.",
    eyebrow: "Strategy research · scalping",
    metrics: [
      { value: "21", label: "scalping variants tested" },
      { value: "0", label: "passed" },
      { value: "5%", label: "of a 30-minute DAX move goes on the spread" },
    ],
  },
  {
    slug: "bill-williams-trading-chaos-tested",
    title: "Bill Williams' Trading Chaos, tested on forex",
    short: "Trading Chaos, tested",
    date: "2026-11-12",
    summary:
      "The three Wise Men, written as fixed rules: the divergent bar to get in, the Awesome Oscillator and fractals to add on in a 1-4-3-2-1 pyramid, the Alligator's red line to get out. Tested on nine forex pairs on hourly, four-hour and daily charts against random starts managed the same way. It failed on all three; its one pass rested on five trades and was gone in later years.",
    eyebrow: "Strategy research · myth busting",
    metrics: [
      { value: "0 of 3", label: "charts passed" },
      { value: "5 of 2,949", label: "campaigns carried the one pass" },
      { value: "−0.349R", label: "a campaign on unseen years" },
    ],
  },
  {
    slug: "market-timing-folklore",
    title: "Market timing folklore: 14 timing rules, tested",
    short: "Market timing folklore",
    date: "2026-09-30",
    summary:
      "The London fix, the overnight drift, the Fed's calendar, the turn of the month, Shanghai's gold hours and bitcoin's evening, each written as a fixed rule and tested at a real broker's costs. Most of the patterns are real. Almost none of them pays, and one only worked once I changed the hour I paid the spread.",
    eyebrow: "Strategy research · myth busting",
    metrics: [
      { value: "14", label: "timing rules tested" },
      { value: "0", label: "passed as first written" },
      { value: "t 5.06", label: "bitcoin's evening, before fees" },
    ],
  },
  {
    slug: "ict-smart-money-concepts-tested",
    title: "ICT and Smart Money Concepts, tested on 23 years of data",
    short: "ICT and Smart Money Concepts, tested",
    date: "2026-10-07",
    summary:
      "Changes of character, liquidity sweeps, order blocks and fair value gaps, written as fixed rules and set against 10,000 random-entry histories at a real broker's costs. Including the four-hour change of character a viral video called the best of 100,000 strategies. None of them passed.",
    eyebrow: "Strategy research · myth busting",
    metrics: [
      { value: "86%", label: "of random runs beat the CHoCH" },
      { value: "23 yrs", label: "of US500 and NAS100" },
      { value: "0 of 6", label: "ICT ideas passed" },
    ],
  },
  {
    slug: "three-strategies-that-held-up",
    title: "Three strategies that held up in my testing",
    short: "Three strategies that held up",
    date: "2026-11-06",
    summary:
      "Over sixty trading ideas through one strict test: written down first, real broker costs, 10,000 random-entry Monte Carlo runs and t above 3. Gotobi on the yen, the NAS100 noise band and the commodity-cross reversion are what held up. Corrected on 27 December 2026: the noise band's t is 3.15, not 3.72, once the spread is charged in points.",
    eyebrow: "Strategy research · data to September 2026",
    metrics: [
      { value: "60+", label: "ideas tested" },
      { value: "t 4.77", label: "gotobi on USDJPY" },
      { value: "10,000", label: "random runs each" },
    ],
  },
];

// Newest first, wherever the list is shown.
reports.sort((a, b) => b.date.localeCompare(a.date));

export function getReport(slug: string) {
  return reports.find((r) => r.slug === slug);
}
