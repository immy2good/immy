import raw from "./gold-fair-value-gap-backtest.json";
import { GrowBars } from "@/components/research/banana-anim";
import { BeforeAfter, ImpossibleFill, SkippedTrade, type Impossible, type Skipped } from "@/components/research/gold-anim";
import { Bullets, Figure, P, Section, Spec, StatsTable, Steps, Verdict } from "@/components/research/parts";

// Numbers from the edge lab's hypotheses 138 (withdrawn) and 160 (docs/reports/h138.md, h160.md, trade-files.md):
// running totals from their trade files, best version of the first run (no trend filter). The words are mine.
const d = raw as unknown as { dt: string[]; a: number[]; b: number[]; imp: Impossible; skip: Skipped };

const A = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a className="text-q-blue underline-offset-4 hover:underline" href={href}>{children}</a>
);

export const toc = [
  { id: "rule", label: "The rule" },
  { id: "fills", label: "Fault 1: impossible fills" },
  { id: "ahead", label: "Fault 2: looking ahead" },
  { id: "corrected", label: "The corrected result" },
  { id: "caught", label: "How it was caught" },
  { id: "check", label: "Check your own backtest" },
  { id: "limits", label: "What this does not show" },
];

export function Lede() {
  return (
    <>
      A popular chart pattern on gold came through my lab with a score of 5.21, far above the 3 I ask for. Then I found that
      my own code had filled orders at prices nobody could have got, and had skipped losing trades using information from later in the
      day. With both faults fixed, the score is 0.14: nothing. Here is how each one works, with real trades, and how to look for them in
      your own backtest.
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
              { k: "Score, before and after", v: "5.21 → 0.14", n: "t-score of the first run's best version, same rule and same years" },
              { k: "Impossible trades", v: "174", n: "of 2,525, and every one made money before costs" },
              { k: "Their share of the profit", v: "89%", n: "from 7% of the trades" },
            ]}
          />
          <Figure
            title="The same gold rule, before and after the faults were fixed"
            sub="Running total after costs, 2016 to mid-2023, in normal days: 1 is one normal day's move in gold. The first run was charged a wider spread than the corrected one, so the gap is not down to costs."
            legend={[{ label: "First run", kind: "s2line" }, { label: "Faults fixed", kind: "s1line" }]}
          >
            <BeforeAfter dt={d.dt} a={d.a} b={d.b} />
          </Figure>
          <p className="rounded-xl border border-q-edge bg-q-band p-4 text-[14px] leading-[1.6] text-q-muted">
            <strong className="text-q-fg">Software, not advice.</strong> This is a record of past research on historical data, run in my own
            lab. It is not a recommendation to trade, not an offer, and not a forecast. The t-score is the average result divided by its
            uncertainty: around 2 is common by luck when many ideas are tried, so I ask for more than 3 before calling anything proven. The lab&apos;s first door, which this rule got through, is a looser luck test and puts no money at risk.
          </p>
        </div>
      </section>

      <Section id="rule" title="The rule: wait for gold to come back to the gap">
        <P>
          When price moves so fast that three candles in a row leave a hole between the first and the third, traders call the hole a{" "}
          <strong>fair value gap</strong>. The idea, made popular by Michael Huddleston (ICT), is that price tends to come back to the gap and
          then carry on. So you leave an order inside the gap and wait.
        </P>
        <Spec
          rows={[
            ["Gap", "Three 15-minute candles on gold that leave a hole of at least a twentieth of a normal day's range. It counts for the next 20 candles, or until price runs all the way through it."],
            ["Entry", "A limit order at the middle of the gap, in the direction of the jump, 07:00 to 10:00 and 12:00 to 16:00 London. One trade at a time."],
            ["Exit", "Stop just beyond the far side of the gap. Target 1.5 times the risk. Anything still open closes at 21:00 London."],
            ["Versions", "Five: gold with and without an hourly trend filter, gold entered at the near edge, and the same rule on EURUSD and the Nasdaq-100. The best in the first run was gold without the filter, the one charted on this page."],
            ["Data", "Five-minute bars, January 2016 to June 2023, with Pepperstone's spread."],
          ]}
        />
        <P>
          <strong>Where it came from.</strong> The sessions, the trend filter and the 1.5 target come from{" "}
          <A href="https://github.com/foeed/FvgGold-EA">FvgGold-EA</A>, a free, open-source gold robot by foeed on GitHub. I wrote my own simpler rule from
          the idea. It leaves out that robot&apos;s gap scoring and trade management and enters at a different price, so this is not a test of FvgGold-EA. The
          faults on this page were in my code, not in theirs.
        </P>
      </Section>

      <Section id="fills" title="Fault 1: orders filled at prices nobody could get">
        <P>
          The rule holds one trade at a time. My code took the gaps one by one, oldest first, and followed each to the end of its trade before
          looking at the next. By then the clock had often moved on: price had already crashed through the next gap, and through the stop behind
          it, and the code never asked. In about three in four of these cases no trade was even open when that happened. The code had simply run
          ahead in time, which is also the root of fault 2.
        </P>
        <P>
          The order then &quot;filled&quot; on the wrong side of its own stop. The code saw price beyond the stop and closed the trade at the stop
          price, which was better than the entry. <strong>A stop is meant to limit a loss. Here it booked a profit.</strong>
        </P>
        <Figure
          title="A real example: the backtest makes money while gold falls"
          sub="The gap in blue, the stop dashed red. Switch between what the backtest booked and what a real order would have done."
        >
          <ImpossibleFill e={d.imp} />
        </Figure>
        <P>
          It happened 174 times in 2,525 trades, always in the rule&apos;s favour. Those few trades carried nearly all of the result:
        </P>
        <GrowBars
          wide
          max={61.5}
          rows={[
            { label: "174 impossible", value: 54.7, text: "+54.7", tone: "s2" },
            { label: "Other 2,351", value: 6.8, text: "+6.8" },
          ]}
        />
        <P>
          In 118 of the 174, an order placed properly would have filled in or before that same bar, as in the example. Those honest versions averaged −0.36R before
          costs, where R is the risk taken on the trade. The fault had turned a group of losers into the best trades in the test.
        </P>
        <P>
          Leave the 174 out and the score drops from 5.21 to 0.80. A smaller fill fault sat beside it. On 191 trades price filled the
          order and hit the stop inside the same five-minute bar, then closed back. My code kept them open as if the stop had not been touched. A limit
          order sits between the market and its stop, so price must have filled it first and then stopped it: each of those is a loss.
        </P>
      </Section>

      <Section id="ahead" title="Fault 2: skipping trades because of what happened later">
        <P>
          With the fills fixed I ran it again, and it still passed my first test, though far more weakly. A fresh review of the code then
          found something quieter. When two gaps were waiting, the code dealt with the older one first, all the way to its fill, and only then
          looked at the newer one. If the newer gap filled first, that trade was dropped, because the code already knew the older one would
          fill later.
        </P>
        <Figure
          title="A real example: the loss that never made it into the report"
          sub="Gap A in amber formed first, gap B in blue 15 minutes later. R is the risk taken on a trade: a loss at the stop is −1R."
        >
          <SkippedTrade e={d.skip} />
        </Figure>
        <P>
          This is not random noise. For price to reach the older gap after filling the newer one, it usually has to keep moving against the newer
          trade. So the trades being skipped were mostly losers. Dealing with the gaps in the right order added 220 trades and removed 21. Before costs the added ones averaged{" "}
          <strong>−0.32R</strong>, against +0.08R for the rest.
        </P>
      </Section>

      <Section id="corrected" title="With both fixed, there is nothing left">
        <StatsTable
          table={{
            head: ["Gold, no trend filter", "Trades", "t-score"],
            rows: [
              ["First run", "2,525", "5.21"],
              ["Same run, impossible trades left out (a check only)", "2,351", "0.80"],
              ["Fills fixed", "2,261", "1.51"],
              ["Fills and look-ahead fixed", "2,460", "0.14"],
            ],
          }}
        />
        <P>The other four versions went the same way. The lab judges all five together, because the best of five always looks better than it is.</P>
        <StatsTable
          table={{
            head: ["Version", "t, first run", "t, corrected"],
            rows: [
              ["Gold, no trend filter", "5.21", "0.14"],
              ["Gold, with the trend filter", "4.65", "1.08"],
              ["Gold, entered at the near edge", "4.38", "0.52"],
              ["Nasdaq-100, with the trend filter", "3.69", "0.49"],
              ["EURUSD, with the trend filter", "2.96", "−5.39"],
            ],
          }}
        />
        <P>
          The best corrected version scores 1.08. Luck alone matches a set of five like this about 27% of the time (p 0.274), and my mark is 10%.{" "}
          <strong>So the rule was dropped.</strong> The corrected run was even charged a lower spread, because my cost figures for gold had improved in between.
          At the first run&apos;s spread it does worse.
        </P>
      </Section>

      <Section id="caught" title="How it was caught, and why the pass had lasted">
        <Steps
          items={[
            {
              title: "14 December: it passes",
              text: "The rule clears the lab's first door, which leads to scoring on new data with no money at risk. It was one of 13 rules to do so. The luck test, the random entries and the split into two halves all agreed, because all of them were fed the same faulty trades.",
            },
            {
              title: "22 December: the trades are written out one by one",
              text: "To show old tests on a chart, I saved every trade with its entry, stop and exit. 174 entries were on the wrong side of their stop. No summary figure had shown it. A list of trades did.",
            },
            {
              title: "The first fix still passes",
              text: "With real fills, luck alone matched the five versions only 1.9% of the time. That would have been an easy place to stop.",
            },
            {
              title: "A fresh pair of eyes finds the look-ahead",
              text: "The fix was reviewed by an AI agent that had not written it. It found that my code handled the gaps in the order they formed, not the order price reached them, and its own version of the rule failed. That second run was thrown out as well.",
            },
            {
              title: "The final run fails",
              text: "The rule is off the list, so 12 rules remain through that first door. I checked the other 12 for the same fill fault and found none. One of them still has trades where five-minute bars cannot tell whether the entry or the stop came first, and finer data has to settle it.",
            },
          ]}
        />
        <P>
          Live scoring would not have saved me quickly. The rule was already being scored on new days, by the same faulty code, so it carried
          the same free money. It had even been listed as a candidate for a small real-money trial. No money was ever put on it.
        </P>
      </Section>

      <Section id="check" title="How to check your own backtest">
        <P>You need the list of trades, not the summary. Most testers can export it.</P>
        <Steps
          items={[
            {
              title: "Is every entry on the right side of its first stop?",
              text: "A buy must be above its stop and a sell below it. In a spreadsheet, one column does it: entry minus stop for buys, stop minus entry for sells. Every row should be above zero. Use the stop the trade started with, not one moved later.",
            },
            {
              title: "Did the market trade at your exit price?",
              text: "Compare each exit with the high and low of the bar it happened in, allowing for the spread. If the price is outside the bar, nobody could have got it.",
            },
            {
              title: "Do any stopped trades show a profit?",
              text: "Unless the stop had been moved, a stopped trade is a loss. A profit there is a fault.",
            },
            {
              title: "Is a handful of trades carrying it?",
              text: "Sort by profit and look at the best 20 on a chart. Of my best 20, 19 were impossible trades that lasted five minutes and made at least two thirds of a normal day's move.",
            },
            {
              title: "How many trades filled and hit the stop in the same bar?",
              text: "Count them, and find out how your tester settled them. For a limit order, a stop touched in the fill bar should be a loss, unless finer data shows otherwise.",
            },
            {
              title: "Why was each signal skipped?",
              text: "List the signals the test did not take, with the reason. The reason must be something you could have known at that moment. If the skipped ones are mostly losers, look harder.",
            },
            {
              title: "Would it give the same trades if the data stopped there?",
              text: "Cut the data off in the middle of a busy session, not at the end of a day, and run it again. Every trade entered before the cut should still be there at the same price, and no new one should appear. Repeat at several points, because a cut only catches a look-ahead that crosses it. Mine looked ahead by a few hours inside one day, so a cut at midnight would have shown nothing.",
            },
          ]}
        />
      </Section>

      <Section id="limits" title="What this does not show">
        <Bullets
          items={[
            <><strong>Not that fair value gaps never work.</strong> One set of rules failed on three markets over these years. Other rules, markets or timeframes were not tested here.</>,
            <><strong>Not a clean second chance.</strong> The corrected rule was run on the same years as the first one. That is good enough to drop a rule, and would have been weak evidence for keeping it.</>,
            <><strong>Not tick by tick.</strong> Five-minute bars hide the order of events inside each bar, and the costs are one broker&apos;s spread without slippage.</>,
            <><strong>An older figure of mine is affected.</strong> My <A href="/research/ict-smart-money-concepts-tested">ICT and Smart Money report</A> has an earlier test of this gold idea, with separate code, at t 2.47. It had already failed my bar. That code handles waiting gaps in the same faulty order, so the figure may be too kind.</>,
          ]}
        />
        <P>
          I have been caught by a fill fault before, in my own test of <A href="/research/hougaard-school-run-tested">Tom Hougaard&apos;s School Run</A>. Saving
          every trade with its stop is now a standard part of a test in my lab. How the rest of the lab works is on <A href="/lab">the lab page</A>.
        </P>
        <P>
          Hypotheses 138 (withdrawn) and 160 in my lab. The corrected rule and its pass mark were written down before it was run.
          Research record only: not financial advice and not an offer of any product or service. Trading CFDs carries a high risk of losing money.
        </P>
      </Section>
    </>
  );
}
