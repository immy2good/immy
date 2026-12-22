// The lab explainer's twelve steps: plain data, shared by the site's /lab page and the standalone
// artifact build. Facts come from itradeaims-edge-lab (docs/goal.md, ADRs 0023 to 0033,
// docs/specs/machinery-v2.md, hunt/README.md, hunt/door.json). Check them there before changing a number.
//
// A step: { id, label, title, paras: [text], list?: [{ b, t }], fig?, note? }
// fig kinds: "funnel", "timeline", "catch", "stairs".

/** Date of the kit certificate whose catch rates step 2 shows (edge-lab hunt/door.json "measured"). */
export const CERT_DATE = "19 December 2026";

export const steps = [
  {
    id: "overview",
    label: "Overview",
    title: "Almost every idea dies on the line, and that is the point",
    paras: [
      "Every idea the lab tests rides the same line, left to right. Each station can throw it off. The blue tokens are candidate rules: watch how few get far.",
      "The line has one job: to tell a real edge from luck before any money depends on it. A result is a past fact, labelled research, never a promise or advice.",
    ],
    fig: { kind: "funnel", rows: [["Tried", 3.2e6, "3.2 million"], ["Through the forward door", 12, "12"], ["Proven for money", 0, "0"]] },
    note: "Counts as of 21 December 2026, bars on a log scale. More than three million rule variants tried, a handful being watched forward, none yet proven for money. One of the first thirteen was withdrawn on 22 December 2026 when our own checks found a fault in its test.",
  },
  {
    id: "kit",
    label: "Kit check",
    title: "Before it hunts, the lab proves it can find edges planted on purpose",
    paras: [
      "This station tests the line itself, not a candidate. Edges of known strength are planted into worthless rules built from real prices, and the whole unchanged line runs on them, hundreds of times. That measures what the lab can actually see.",
      "Strength is measured as a Sharpe ratio: yearly return divided by how much it swings. At a Sharpe of 1, a strategy loses about one year in six.",
    ],
    fig: { kind: "catch", rows: [["Alone", 87], ["Family of 5", 72.5], ["Family of 20", 57.5]] },
    note: `How often a planted edge of Sharpe 1 gets through the forward door. Certificate of ${CERT_DATE}.`,
    after: "Any change to the judging code stops the hunt until the kit is certified again, and every round report states the smallest edge it could have seen.",
  },
  {
    id: "data",
    label: "Data and the seal",
    title: "Recent years are locked away so they can judge rules, not be searched",
    paras: [
      "Market data, ticks and bars, lives in one store. The hunt's data starts in 2016 and is cut by date into parts with different jobs:",
    ],
    fig: { kind: "timeline" },
    list: [
      { b: "Find half", t: "where rules are searched for." },
      { b: "Check half", t: "opened once per rule, and every opening is logged." },
      { b: "Sealed months", t: "left out of the data pack the search uses; on a machine that also holds them, scripts cut by date and check it. Read once per idea, for a frozen rule, and only when the lab's coordinator, an AI agent, approves it." },
      { b: "Forward", t: "days no rule has seen, scored as they arrive." },
    ],
  },
  {
    id: "screen",
    label: "Data-first screen",
    title: "A round starts from something odd in the data, not from a trading idea",
    paras: [
      "Each hunt round begins with a screen: a plain question asked of raw prices, written down and published to the lab's record before it runs. It holds no theory about why markets move.",
      "The screen surfaces oddities, places where price behaves unlike its surroundings. Only an oddity, or one an earlier round found, may start a round. Published and internet ideas stay out of the hunt (they are tested on a separate, public track).",
      "Nothing ties the hunt to candles or timeframes: ticks, event times and links between markets are all fair views.",
    ],
  },
  {
    id: "family",
    label: "Family of 20",
    title: "An oddity becomes a family of at most 20 rules, frozen before scoring",
    paras: [
      "A wide screen only proposes. What gets judged is a small family: at most about 20 rule variants, each with a minimum number of trades, declared in a file and published before a single score runs.",
      "Why small: the luck bar for the best of N worthless rules rises with N. At 20 rules a modest edge can still stand out; among 2,000 it is lost in the noise.",
      "The family is judged on markets the screen did not read.",
    ],
  },
  {
    id: "registry",
    label: "Registry and ledger",
    title: "Every test and every try is written down, so nothing is run twice or forgotten",
    paras: [],
    list: [
      { b: "The registry", t: "gives each test an identity from everything that decides its result: system, settings, market, dates, costs, data and engine. Before a test it is checked; if the exact test exists, its result is reported instead of run again. After, the test is added." },
      { b: "The tries ledger", t: "counts every rule variant the edge hunt has tried since its first round, hundreds of thousands of them. That honest count is printed beside every result: one hit in a thousand tries is not one hit in ten." },
    ],
  },
  {
    id: "twins",
    label: "Twins judge",
    title: "Each trade must beat its random twins, after modelled costs",
    paras: [
      "For every trade the judge draws 10 random twins: same market, same side, same holding time, entered at a random moment in the same month and hour of day, paying the same cost. The rule must beat its twins, so only its timing is being scored.",
      "A second judge compares the trade with the market's own drift over the year before it. The lower of the two scores decides.",
      "Costs are modelled on a real broker's: spread by side, commission, overnight swaps priced for the trade's own years, and stops that fill at the open when price gaps through them.",
    ],
  },
  {
    id: "luck",
    label: "Luck test",
    title: "The family's best rule must beat what luck alone would produce",
    paras: [
      "The family is tested as one: how often would the best of this many worthless rules score this well? It passes only if that chance is under 10%, over the whole span from 2016 to mid-2023.",
      "The rule must also stay above zero after costs in both the find half and the check half. The chance the pick is overfit is reported beside it, and a discount for every variant the lab has ever tried is printed with it.",
      "Passing is the forward door. By design it lets some lucky rules through, roughly one worthless family in ten: forward months sort them, and no money is at risk.",
    ],
  },
  {
    id: "forward",
    label: "Forward scoring",
    title: "Rules through the door are scored every day on days they have never seen",
    paras: [
      "A server scores each rule on the forward list daily, from fresh prices, with the same code and costs that judged it. Forward months start in November 2026, after the data every listed rule was built on ended.",
      "The output is facts only: trades and running totals, no verdict. A weekly line reports what entered, what runs and how each does.",
      "Results are judged by t, which measures how far a result stands above chance: at t 2 one worthless idea in forty passes by luck, so the lab asks for 3. Reaching t 3 on fresh data takes about 9 ÷ Sharpe² years, so forward weeks mostly check that a rule trades as modelled.",
    ],
  },
  {
    id: "incubation",
    label: "Incubation door",
    title: "A rule may trade small real money while its proof builds",
    paras: [
      "Waiting years for proof teaches nothing about real fills. So a rule may incubate on the owner's own account, at small size, if, among other checks, it:",
    ],
    list: [
      { t: "passed the forward door on the certified kit;" },
      { t: "has at least 3 months of forward scoring, averaging above zero after costs;" },
      { t: "stays above zero at 1.5 times its modelled costs, in each half of its history;" },
      { t: "does not belong to an idea a sealed read already killed;" },
      { t: "is named by the owner." },
    ],
    fig: { kind: "stairs" },
    after: "Size steps up only on live evidence, with written cut rules and a 5% account stop. No rule is incubating yet. Some that do will turn out to be luck and lose; the size and the cut rules cap that loss. Incubating is never called proven.",
  },
  {
    id: "money",
    label: "Money door",
    title: "Proven means beating chance by a wide margin on months no search ever touched",
    paras: [
      "Full size and any product claim come only through the money door: t above 3 on data the rule was never chosen on.",
      "The main route is a book: several rules that move independently, fixed together, then proven together on fresh months. The goal is a book with a live Sharpe of 1 or more after costs.",
      "The lab plans for half of a discovered edge to survive real trading, so about four near-unrelated rules, each at the lab's minimum strength, make a book. A book only just at the goal needs about nine years of fresh months to be proven; a stronger book needs far fewer.",
    ],
  },
  {
    id: "cortex",
    label: "Into Cortex",
    title: "The lab's output goes to Cortex: every test's trades, and models when a rule earns one",
    paras: ["The lab ships no standalone trading robots. It is building the hand-off to Cortex, the trading app:"],
    list: [
      { b: "Model files", t: "each with a manifest (planned): inputs, markets, what the output means, version and hash." },
      { b: "A trade file for every test", t: "passed or killed, so its trades show on the chart like a backtest." },
      { b: "The lab's scoring", t: "which stays the judge behind Cortex's Lab." },
    ],
    after: "Next, the lab runs through Cortex itself: a test is written as a card, Cortex runs the same test engine for every user, and the run can be replayed on the chart.",
  },
];

/** Bar width in percent on a log scale from 0 to `max`; zero draws nothing. */
export const logWidth = (v, max) => (100 * Math.log10(v + 1)) / Math.log10(max + 1);

/** How long autoplay stays on a step: its words at an easy 180 a minute, 25 seconds at least. */
export const dwell = (s) => {
  const text = [s.title, ...s.paras, ...(s.list || []).map((l) => `${l.b || ""} ${l.t}`), s.after, s.note].join(" ");
  return Math.max(25000, (text.split(/\s+/).length / 180) * 60000);
};
