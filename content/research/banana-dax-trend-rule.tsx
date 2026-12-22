import raw from "./banana-dax-trend-rule.json";
import { EquityRace, GrowBars, LuckTest, TradeReplay, type LuckHist, type Trade } from "@/components/research/banana-anim";
import { Bullets, Figure, P, Section, Spec, StatsTable, Steps, Verdict } from "@/components/research/parts";

// Numbers from the edge lab's hypotheses 155 and 156 (docs/reports/h155.md, h156.md; registry
// T-1b07ce27f0): equity, twins and example trades from h156's judge trades, the histogram from the
// H155 screen's per-setting t-scores. The words are mine.
const d = raw as unknown as { eq: number[]; tw: number[]; dt: string[]; hist: LuckHist; ex: Trade[] };

export const toc = [
  { id: "before", label: "What came before" },
  { id: "rule", label: "The rule" },
  { id: "trades", label: "Example trades" },
  { id: "screen", label: "The screen" },
  { id: "optimiser", label: "Against an MT4/MT5 optimiser" },
  { id: "read", label: "The one read" },
  { id: "years", label: "Year by year" },
  { id: "inside", label: "Inside the trades" },
  { id: "model", label: "The filter model" },
  { id: "limits", label: "Why it isn't an edge yet" },
  { id: "next", label: "Next" },
];

export function Lede() {
  return (
    <>
      After about 188 tests of my Banana EA's ideas, none of which held up, one shape of the idea, picked from 2.3 million settings, was frozen
      and tested once on five years of data no test had read. It made money after costs in every one of those years and beat random entries.
      Its score is still under the bar I set for calling something real, so this is a lead, not a proven edge.
    </>
  );
}

export function Body() {
  return (
    <>
      <section className="border-t border-q-line">
        <div className="mx-auto flex max-w-[880px] flex-col gap-5 px-[clamp(20px,4vw,48px)] py-[clamp(40px,5vw,64px)]">
          <Verdict
            items={[
              { k: "Average a trade, after costs", v: "+0.141R", n: "1,029 trades on unread DAX, 2011 to 2015" },
              { k: "t-score", v: "2.51", n: "this test's mark was 2; the lab's bar for proven is 3" },
              { k: "Years positive", v: "5 of 5", n: "random entries made +0.015R a trade" },
            ]}
          />
          <Figure
            title="Running total of the frozen rule on years it had never seen"
            sub="R after Pepperstone's spread and swap, trade by trade, against ten random twins a trade with the same side, stop and exits."
            legend={[{ label: "The rule", kind: "s1line" }, { label: "Random entries", kind: "s2line" }]}
          >
            <EquityRace D={d} />
          </Figure>
          <p className="rounded-xl border border-q-edge bg-q-band p-4 text-[14px] leading-[1.6] text-q-muted">
            <strong className="text-q-fg">Software, not advice.</strong> This is a record of past research on historical data, run in my own
            lab. It is not a recommendation to trade, not an offer, and not a forecast. R is the risk taken on a trade: a loss at the first
            stop is about −1R.
          </p>
        </div>
      </section>

      <Section id="before" title="What came before: a long run of Banana tests that failed">
        <P>
          Banana is my own EA. I have traded the DAX on the 5-minute chart since 2012, and I have tested Banana in my lab more than any
          other idea: about 188 recorded tests before this one, on the DAX and other markets. None held up: each was killed or did not survive a stricter look. That history is why this result is held to a high bar:
          the more often an idea is tried, the more likely one try looks good by luck.
        </P>
        <Steps
          items={[
            {
              title: "The EA as it ships, on the 5-minute DAX",
              text: "It passed at t 3.00 on the months it was tuned on. On years it had not been tuned on it was positive in most years but far too small to trade: the pass was mostly the tuning. Run on real ticks instead of a one-minute model, it lost money.",
            },
            {
              title: "Other charts: 1-minute, 15-minute, hourly, 4-hour",
              text: "None beat random entries by enough to tell it from luck. The 15-minute and hourly charts made money on too few trades; the 1-minute lost.",
            },
            {
              title: "A search of 12,960 settings of Banana v7",
              text: "From the 5-minute to the hourly chart. The best setting was the best of a lucky search: it lost its edge on the years it had not seen.",
            },
            {
              title: "The pattern on its own, and the Banana Seed",
              text: "The candle pattern with fixed 2R, 3R or 5R targets did not beat random entries. The nearest was the Seed on the 30-minute chart at t 2.55; re-tested later as a family, it failed its luck test.",
            },
            {
              title: "Banana Auto and ways of managing it",
              text: "Stopping after the day's first loss, prop-challenge start days and risk sizes, take-or-skip models, sizing by a market-state model, and pyramiding into winners. None beat luck out of sample.",
            },
            {
              title: "Four charts fused",
              text: "Taking the 5-minute pattern only when the 15-minute, 30-minute and hourly charts agreed. It lost after the spread.",
            },
            {
              title: "This study: 2.3 million settings, then one read",
              text: "The screen below failed its luck test too. But its best shape, frozen and run once on unread years, held up. That is the result on this page.",
            },
          ]}
        />
      </Section>

      <Section id="rule" title="The rule catches a breakout in a trend and gives it room">
        <P>The screen chose these settings; the words here are the whole rule.</P>
        <Spec
          rows={[
            ["Trend", "The 13-period EMA at least one ATR(20) above the 34-period EMA for a long, or below it for a short."],
            ["Signal", "A Banana candle pattern closes on the 5-minute DAX, 09:00 to 12:00 or 15:00 to 17:30 Frankfurt, on a day whose range is under 125% of its 45-day average."],
            ["Entry", "A stop order 0.2 points beyond the signal bar, live for one bar only."],
            ["Stop", "One ATR beyond the bar. Target 10R, rarely reached."],
            ["Break-even", "At +1R the stop moves to the entry price."],
            ["Day end", "Anything still open is closed at 17:30 Frankfurt."],
            ["Costs", "Pepperstone's GER40 spread for the minute of the day of entry and exit, and overnight swap. One trade risks 1R."],
            ["Judge", "Ten random twins a trade: a random minute in the same month and hour, same side, stop and exits."],
          ]}
        />
      </Section>

      <Section id="trades" title="Four real trades, replayed bar by bar">
        <P>
          One for each way a trade ends: a rare 10R target, a day-end exit in profit, a break-even scratch and a full loss. Three in four
          trades lose or scratch; the few long runners pay for them.
        </P>
        <Figure
          title="Real 5-minute DAX bars from the unread years"
          sub="Entry in blue, first stop dashed red, the stop at break-even in white, the 10R target dotted green."
        >
          <TradeReplay trades={d.ex} />
        </Figure>
      </Section>

      <Section id="screen" title="The search itself failed its luck test">
        <P>
          The rule came from a screen of 2,306,880 settings of the Banana logic on DAX 2016 to mid-2023: stops, entries, exits, sessions and
          every combination of EMA filters. Searching that many settings always turns up a winner by chance, so the whole search is judged in
          one luck test. It reruns the search thousands of times on data with any edge removed and records the best score each time.
        </P>
        <Figure
          title="2.3 million settings, and where luck's best scores fall"
          sub="Counts on a log scale; settings below t −6 are off the left edge. The red band runs from the median to the 95th percentile of the best score found by luck."
        >
          <LuckTest H={d.hist} best={4.37} p50={3.59} p95={4.91} />
        </Figure>
        <P>
          The real best, t 4.37, sat inside luck&apos;s range: in about 14% of luck runs the best was at least as good (p 0.139, against a
          mark of 0.10). The in-sample winner also fell below the median out of sample 57% of the time. <strong>So the screen was killed:</strong>{" "}
          on its own years, its best is indistinguishable from the best of a lucky search.
        </P>
      </Section>

      <Section id="optimiser" title="What a MetaTrader optimiser would have told me">
        <P>
          If I had run this search in the MT4 or MT5 Strategy Tester&apos;s optimiser, I would have stopped at the screen&apos;s best setting. On
          its own years, 2016 to mid-2023, it looks like a finished strategy. Every number below is real, and none of it is evidence: it is
          the best of 2.3 million tries, chosen on the same years it is scored on.
        </P>
        <StatsTable
          table={{
            head: ["", "Optimiser's pick, 2016 to mid-2023", "Frozen, unseen 2011 to 2015"],
            rows: [
              ["Trades", "1,654", "1,029"],
              ["Net after costs", "+207.2R", "+145.2R"],
              ["Average a trade", "+0.125R", "+0.141R"],
              ["Compounded at 1% per R", "+525%", "+262%"],
              ["Profit factor", "1.27", "1.30"],
              ["Beats luck?", "No: p 0.139, PBO 0.57", "Cleared its mark: t 2.21 over random twins (bar 3)"],
            ],
          }}
        />
        <P>
          The optimiser&apos;s report and the real test can look alike on the surface; what differs is what stands behind them. This time the
          unseen years held up. Usually they don&apos;t. The shipped Banana EA, tested on the months it was tuned on, passed at t 3.00; on years it
          had not been tuned on it shrank to too little to trade. Modelling matters as much: in my lab's port of the EA, filling
          trades on one-minute OHLC bars (the path MT5's "1 minute OHLC" mode guesses inside each bar) gave +0.078R a trade on the
          5-minute DAX; on real ticks it made −0.032R.
        </P>
        <Bullets
          items={[
            <><strong>Every try is counted.</strong> An optimiser shows the winner and forgets the 2.3 million it beat; the luck test judges the whole search.</>,
            <><strong>Years kept aside.</strong> The rule is frozen before it meets data it was not chosen on, and that data is read once.</>,
            <><strong>Random twins.</strong> Each trade is compared with random entries in the same month and hour, so a rising market can&apos;t pass as skill.</>,
            <><strong>Real costs.</strong> The broker&apos;s spread by minute of the day and swap, on one-minute bars built from ticks.</>,
          ]}
        />
      </Section>

      <Section id="read" title="Then one look at five years nobody had read">
        <P>
          Its best shape was frozen, with the pass marks written down first, and run once on DAX 2011 to 2015. Those years were downloaded
          for this test and opened only here. Years from 2016 chose the rule, and mid-2023 on had already been read by earlier Banana tests.
        </P>
        <StatsTable
          table={{
            head: ["Mark, written before the run", "Needed", "Got"],
            rows: [
              ["Average after costs, with its t", "above 0, t ≥ 2", "+0.141R, t 2.51"],
              ["Excess over random twins", "t ≥ 2", "+0.126R, t 2.21"],
              ["At 1.5 times the spread", "above 0", "+0.122R"],
              ["The lab's bar for a proven edge", "t ≥ 3", "not met"],
            ],
          }}
        />
      </Section>

      <Section id="years" title="Every unread year made money, the last two the most">
        <GrowBars
          max={55}
          rows={[
            { label: "2011", value: 8.16, text: "+8.2R" },
            { label: "2012", value: 23.22, text: "+23.2R" },
            { label: "2013", value: 13.79, text: "+13.8R" },
            { label: "2014", value: 47.95, text: "+48.0R" },
            { label: "2015", value: 52.12, text: "+52.1R" },
          ]}
        />
        <P>2011 was thin at +0.04R a trade. At 1% of equity per R the account figures were:</P>
        <StatsTable
          table={{
            head: ["Figure", "Value"],
            rows: [
              ["Net profit", "+145.2R"],
              ["Win rate", "25.0%"],
              ["Average win / loss", "2.44R / −0.62R"],
              ["Profit factor", "1.30"],
              ["Sharpe (daily, annualised)", "1.12"],
              ["Deepest drawdown", "26.8R (23.9%)"],
              ["Longest losing run", "18 trades"],
              ["Compounded, 1% per R", "+262% over 4.9 years"],
              ["Monte Carlo deepest drawdown, 5th to 95th", "18.7% to 37.5%"],
              ["Paths reaching a 50% drawdown", "1.1%"],
            ],
          }}
        />
      </Section>

      <Section id="inside" title="Longs carry it, and break-even does the heavy lifting">
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="flex flex-col gap-3">
            <span className="text-[13px] font-semibold">Average R a trade, by side</span>
            <GrowBars max={0.25} rows={[{ label: "Longs", value: 0.227, text: "+0.23R" }, { label: "Shorts", value: 0.034, text: "+0.03R", tone: "s2" }]} />
          </div>
          <div className="flex flex-col gap-3">
            <span className="text-[13px] font-semibold">How the 1,029 trades ended</span>
            <GrowBars max={717} rows={[{ label: "Stop", value: 717, text: "717", tone: "muted" }, { label: "17:30", value: 306, text: "306" }, { label: "10R", value: 6, text: "6", tone: "up" }]} />
          </div>
        </div>
        <P>
          Most stops are hit at break-even, for about zero, and the money comes from trades held to 17:30 in a trend. Shorts barely clear
          costs, and a rule that works one way in a market that rose over these years deserves extra doubt.
        </P>
      </Section>

      <Section id="model" title="A model to skip the losers did not earn its place">
        <P>
          I also trained a LightGBM model on the 2016 to 2023 trades to skip the ones that looked like losers, tested walk-forward year by
          year. It kept 946 of 1,304 trades and lifted the average from +0.126R to +0.146R, but a random skip of the same size did as well 24%
          of the time; the gate was 5%. It made things worse in 2019 and 2021. So it was not frozen and not tested on the unread years.
        </P>
        <StatsTable
          table={{
            head: ["Year", "Kept", "Skipped"],
            rows: [
              ["2018", "+0.19R", "−0.12R"],
              ["2019", "+0.12R", "+0.35R"],
              ["2020", "+0.23R", "−0.23R"],
              ["2021", "+0.02R", "+0.26R"],
              ["2022", "+0.17R", "+0.16R"],
              ["2023", "+0.17R", "+0.12R"],
            ],
          }}
        />
      </Section>

      <Section id="limits" title="Why this is not yet an edge">
        <Bullets
          items={[
            <><strong>The score is below the bar.</strong> t 2.51 clears this test&apos;s mark but not the lab&apos;s t 3 for a proven edge.</>,
            <><strong>It was the pick of 2.3 million, after about 188 tests that did not hold up.</strong> Holding up on new years is real evidence, but one read cannot be repeated: those years are now spent.</>,
            <><strong>One data feed.</strong> 2011 to 2015 come from one tick source, with no second feed to cross-check.</>,
            <><strong>Not scored on real ticks.</strong> Fills are modelled on one-minute bars at the order price. For the shipped EA, moving to real ticks cost about 0.11R a trade, close to this rule&apos;s +0.141R.</>,
            <><strong>Mostly longs.</strong> Shorts made +0.03R a trade.</>,
            <><strong>Modelled costs.</strong> The spread is today&apos;s Pepperstone profile by minute of the day, applied to 2011 to 2015. The spreads of those years and slippage on stop orders in fast markets are not modelled.</>,
          ]}
        />
      </Section>

      <Section id="next" title="What happens next">
        <P>
          <strong>Filters, in progress.</strong> A second study is testing simple skip rules on these trades: news in the next hour, very large
          days, the traits of past losers, and what US indices and EURUSD are doing. Each is frozen before its own test. No result yet.
        </P>
        <P>
          <strong>Forward months.</strong> The data after mid-2023 has already been read by earlier Banana tests, so it can kill this rule but
          not confirm it. Confirmation can only come from months that have not happened yet, scored as they arrive from December 2026.
        </P>
        <P>
          Hypotheses 155 and 156 in my lab, each written with its pass mark before any data was run, with a three-stage report and an entry
          in the test registry (T-1b07ce27f0). Research record only: not financial advice and not an offer of any product or service.
          Trading CFDs carries a high risk of losing money.
        </P>
      </Section>
    </>
  );
}
