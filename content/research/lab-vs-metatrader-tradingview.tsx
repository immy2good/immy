import raw from "./banana-dax-156.json";
import { EquityRace, GrowBars, LuckTest, type LuckHist } from "@/components/research/banana-anim";
import { BarFill, CompareTable, LuckSim, Pipeline } from "@/components/research/lab-vs-anim";
import { Bullets, Figure, P, Section, Verdict } from "@/components/research/parts";

// How the edge lab tests a rule, beside the MetaTrader 4/5 strategy testers and TradingView's
// Strategy Tester. Tool features are read from MetaQuotes' and TradingView's own help pages
// (December 2026, linked under Sources). Lab counts come from its ledger, registry, catalogue and
// kit certificate on 21 December 2026; the two real charts reuse hypotheses 155 and 156.
const d = raw as unknown as { eq: number[]; tw: number[]; dt: string[]; hist: LuckHist };

export const toc = [
  { id: "tools", label: "Four tools" },
  { id: "how", label: "How the lab works" },
  { id: "bar", label: "Inside one bar" },
  { id: "search", label: "The search" },
  { id: "twins", label: "Random twins" },
  { id: "kit", label: "Testing the tester" },
  { id: "table", label: "Side by side" },
  { id: "ahead", label: "Where the testers lead" },
  { id: "record", label: "The record so far" },
  { id: "sources", label: "Sources" },
];

export function Lede() {
  return (
    <>
      MetaTrader 4, MetaTrader 5 and TradingView replay a rule over past prices and report the profit. They do that well, and in several ways
      better than I do. What none of them does is mark the best result down for how many settings were tried before it. This page shows how my lab
      works, step by step, and where each tool is ahead.
    </>
  );
}

const lg = (v: number) => Math.log10(v + 1);
const A = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} className="text-q-blue underline underline-offset-2">{children}</a>
);

export function Body() {
  return (
    <>
      <section className="border-t border-q-line">
        <div className="mx-auto flex max-w-[880px] flex-col gap-5 px-[clamp(20px,4vw,48px)] py-[clamp(40px,5vw,64px)]">
          <Figure
            title="Why the best of many backtests always looks good"
            sub="A simulation with random numbers, not market data. Every setting here has no edge at all: each trade is a random draw with an average of zero. Try 10, then 10,000."
            legend={[{ label: "The optimiser's pick", kind: "s1line" }]}
          >
            <LuckSim />
          </Figure>
          <Verdict
            items={[
              { k: "Settings in the hunt's ledger", v: "898,604", n: "plus 2.3 million in one DAX screen, judged by its own luck test" },
              { k: "Through the first door", v: "12", n: "rules allowed into forward scoring" },
              { k: "Proven for money", v: "0", n: "so far; that door needs years of new months" },
            ]}
          />
          <p className="rounded-xl border border-q-edge bg-q-band p-4 text-[14px] leading-[1.6] text-q-muted">
            <strong className="text-q-fg">Software, not advice.</strong> This is a record of research on historical data, run in my own lab,
            and my reading of other tools&apos; public documentation as of December 2026. It is not a recommendation to trade or to use any
            product, not an offer, and not a forecast. MetaTrader is a trademark of MetaQuotes and TradingView of TradingView, Inc.; I am not
            affiliated with either.
          </p>
        </div>
      </section>

      <Section id="tools" title="Four tools, built for different questions">
        <P>
          A strategy tester answers &quot;what would this exact rule have done?&quot;. My lab is built for the question that comes after:
          &quot;would I have found something this good in noise?&quot;. You need both, and I use the first kind too.
        </P>
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            { k: "MetaTrader 4", t: "The old workhorse", p: "Tests one Expert Advisor on one symbol and timeframe. Ticks inside a bar are made up from the smaller bars it holds. Price history is bid only, with one spread for the whole test. It has a parameter optimiser, including a genetic one. A huge library of EAs still runs on it." },
            { k: "MetaTrader 5", t: "The strongest replay engine here", p: "Can test on the broker's recorded ticks with real bid and ask, across several symbols at once, with order delays. Its optimiser runs a full grid or a genetic search on every core, on your own network, or on a paid cloud of thousands of agents. It can hold back the last part of the period as a forward test." },
            { k: "TradingView", t: "The fastest sketchpad", p: "Add a strategy script to a chart and the report appears in seconds, in a browser, with trades drawn on the chart. By default it guesses the path inside each bar from four prices. Paid plans add lower-timeframe fills and longer history. Its documentation describes no parameter optimiser." },
            { k: "My lab", t: "A referee, not a tester", p: "Python code and AI agents today. It is being built into AIMS Cortex, my trading app (in development), which is how I plan to offer it to other people. It scores a rule after the broker's costs, compares it with random entries, counts every setting tried, runs a luck test over the whole search, keeps years of data sealed for one confirming read, and then waits for months that have not happened yet. It is slower to use and has no optimiser, on purpose.", me: true },
          ].map((c) => (
            <div key={c.k} className={`flex flex-col gap-2 rounded-xl border bg-q-card p-4 ${c.me ? "border-q-blue" : "border-q-edge"}`}>
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-q-muted">{c.k}</span>
              <span className="text-[16.5px] font-bold tracking-[-0.01em]">{c.t}</span>
              <p className="text-[14.5px] leading-[1.6] text-q-body2">{c.p}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section id="how" title="How the lab tests a rule, in eight steps">
        <P>Each step exists because of a specific way a backtest can fool you. Pick a step, or let it play.</P>
        <Pipeline />
      </Section>

      <Section id="bar" title="Inside one bar: who knows what happened first?">
        <P>
          A long trade is open with its stop and its target both inside the same five-minute bar. Whether it wins or loses depends on which
          was touched first, and a bar&apos;s four prices do not say. Here the price really went up first. Each tool sees the bar in its own
          way: switch between them and watch the fill.
        </P>
        <Figure
          title="One bar, five ways to fill it"
          sub="An illustration with made-up prices, built to show the mechanism. Entry in blue, stop dashed red, target dashed green; the faint grey line is what really happened."
        >
          <BarFill />
        </Figure>
        <P>
          The guess can be wrong in either direction, and on most bars it makes no difference. It matters most for tight stops and targets
          on large bars.
        </P>
      </Section>

      <Section id="search" title="The optimiser's top row is the least trustworthy number on the screen">
        <P>
          MetaTrader&apos;s optimiser is very good at its job. MetaTrader 5 switches to a genetic search by itself once a grid passes a
          hundred million combinations, can spread the work across a cloud of machines, and sorts the results. The row at the top is the best
          of everything it tried.
        </P>
        <P>
          That is the problem the simulation at the top of this page shows. The more you try, the better the best one looks, edge or no edge.
          MetaTrader 5&apos;s forward test helps: it reruns the best passes on the last part of the period. But you can still pick the best
          of those, and nothing counts the picks.
        </P>
        <P>
          <strong>A real example from my lab.</strong> I screened 2,306,880 settings of one DAX trading idea. The best scored t 4.37, which
          looks like a discovery. The luck test reran the whole search on data with any edge removed and found a best that good in about 14%
          of runs. The pass mark was 10%. <strong>So the search was killed</strong>, and the top row stayed a top row.
        </P>
        <Figure
          title="2.3 million settings, and where luck's best scores fall"
          sub="Real data: an earlier screen of my Banana setup, 5-minute DAX, 2016 to mid-2023. Counts on a log scale. The red band runs from the median to the 95th percentile of the best score found by luck."
        >
          <LuckTest H={d.hist} best={4.37} p50={3.59} p95={4.91} />
        </Figure>
        <P>
          In a tester, that same setting would have been the first line of the optimisation report, with a rising equity curve and a profit
          factor to match. The search that followed it is in <A href="/research/banana-dax-trend-rule">the Banana DAX report</A>. t is the average result
          divided by its uncertainty; about 2 is the usual bar for one test, and I use 3 because so many ideas are tried.
        </P>
      </Section>

      <Section id="twins" title="A rising curve needs something to be compared with">
        <P>
          A MetaTrader report shows the blue line. In a market that drifted up, plenty of long-only rules draw a blue line like it. So every trade in
          my lab gets ten random twins: same market, same side, same stop and exits, entered at a random moment in the same month and hour.
          If the rule only rode the drift, its twins do just as well. The gap between the two lines is the part that timing earned.
        </P>
        <Figure
          title="One frozen DAX rule against its random twins"
          sub="Real data: 1,013 trades on DAX 2011 to 2015, years the rule had never seen. R is the risk taken on a trade: a loss at the first stop is about −1R."
          legend={[{ label: "The rule, after costs", kind: "s1line" }, { label: "Its random twins", kind: "s2line" }]}
        >
          <EquityRace D={d} />
        </Figure>
        <P>
          It made +0.131R a trade after costs; its twins made +0.020R. That gap scores t 1.97, and I had asked for 2, so the rule missed.
          <strong> Corrected on 27 December 2026:</strong> this page first said +0.141R and called the rule a lead. Some of the prices stood an hour late, and
          with the hours put right it no longer clears its mark.
        </P>
      </Section>

      <Section id="kit" title="Testing the tester">
        <P>
          If a search finds nothing, is nothing there, or could the method not have seen it? No tester I know of answers that about itself.
          My lab has to, before it is allowed to judge anything.
        </P>
        <P>
          I plant fake edges of known size into worthless rules built from real prices, run the unchanged judging path over them, and count
          how often each is caught. I also count how often a worthless rule slips through. The result is a certificate. Any change to the
          judging code makes it stale, and nothing is judged until it is measured again.
        </P>
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="flex flex-col gap-3">
            <span className="text-[13px] font-semibold">How often a real edge is caught at the first door</span>
            <GrowBars wide max={100} rows={[{ label: "Tried alone", value: 87, text: "87%", tone: "up" }, { label: "One of 5", value: 72.5, text: "72.5%", tone: "up" }, { label: "One of 20", value: 57.5, text: "57.5%", tone: "s2" }]} />
            <span className="text-[13px] leading-[1.5] text-q-muted">A planted edge with a true yearly Sharpe of 1 after costs, by how many settings were tried beside it.</span>
          </div>
          <div className="flex flex-col gap-3">
            <span className="text-[13px] font-semibold">How often a worthless rule gets through</span>
            <GrowBars wide max={100} rows={[{ label: "Best case", value: 6, text: "6%", tone: "muted" }, { label: "Worst case", value: 11.5, text: "11.5%", tone: "dn" }]} />
            <span className="text-[13px] leading-[1.5] text-q-muted">Across three trade shapes. Certificate measured 19 December 2026, 200 draws per size. A Sharpe of 1 means a year&apos;s average return equals a year&apos;s typical swing.</span>
          </div>
        </div>
        <P>
          The honest reading: the first door misses a modest real edge a good part of the time, and lets some worthless rules in. That is why
          it only opens onto forward scoring, where no money is at risk, and why proof needs a second, stricter door.
        </P>
      </Section>

      <Section id="table" title="Side by side">
        <P>
          My reading of each vendor&apos;s own documentation and of my lab&apos;s code, December 2026. Strong, partial and missing are my
          labels, not scores, and missing includes anything the documentation does not describe.
        </P>
        <CompareTable />
      </Section>

      <Section id="ahead" title="Where the testers are ahead of my lab">
        <P>Plainly, because a comparison that only lists my side would be an advert.</P>
        <Bullets
          items={[
            <><strong>You can see and click everything.</strong> All three have a real interface: settings in a form, trades on the chart, a visual replay with a speed slider in MetaTrader. My lab is code, run by me and by AI agents. Its results are pages like this one. A proper test screen is being built and is not finished.</>,
            <><strong>A real optimiser, at real scale.</strong> MetaTrader&apos;s genetic search and MetaTrader 5&apos;s agent network have no match in my lab. I chose not to build an optimiser yet, since every point it tries must be counted, but that is a gap in search power all the same.</>,
            <><strong>Finer fills.</strong> MetaTrader 5 on real ticks, with order delays, replays execution in more detail than my one-minute and five-minute bars built from ticks. My lab does not model slippage or latency beyond a stress run.</>,
            <><strong>The tested code is the traded code.</strong> An EA that passes in MetaTrader is the same program you attach to a live chart. My rules are Python. Running them live is planned through my trading app and is not built.</>,
            <><strong>Speed to a first answer.</strong> TradingView gives a report in seconds and MetaTrader in minutes. My lab asks for a written hypothesis and a pass mark before any data is touched. That is deliberate, and it is slower.</>,
            <><strong>Trade management.</strong> Break-even, trailing stops, partial exits and scaling are everyday things in an EA or a Pine script. My lab&apos;s main engine handles them case by case today; a standard version is planned.</>,
            <><strong>Anyone can use them.</strong> MetaTrader comes free with a broker account. TradingView has a free tier and a vast public script library. My lab is private, costs me time and compute, and has been checked by nobody outside it.</>,
            <><strong>One broker&apos;s costs.</strong> I charge one broker&apos;s measured spreads, taken from a recent year and applied to past years. MetaTrader 5 with a broker&apos;s own tick history carries the spreads of the day.</>,
          ]}
        />
      </Section>

      <Section id="record" title="What all this strictness has produced so far">
        <P>
          Mostly kills. That is the expected result of an honest filter, and it is also a cost: years of popular ideas, my own long-traded
          strategy included, did not survive it.
        </P>
        <GrowBars
          wide
          max={lg(898604)}
          rows={[
            { label: "Settings in ledger", value: lg(898604), text: "898,604", tone: "muted" },
            { label: "Tests registered", value: lg(393), text: "393", tone: "muted" },
            { label: "Hypotheses", value: lg(155), text: "155", tone: "muted" },
            { label: "Rules catalogued", value: lg(80), text: "80", tone: "muted" },
            { label: "Killed", value: lg(66), text: "66", tone: "dn" },
            { label: "Through first door", value: lg(12), text: "12" },
            { label: "Proven for money", value: 0, text: "0", tone: "up" },
          ]}
        />
        <P>
          Bar lengths are on a log scale; counts are from the lab&apos;s ledger, registry and catalogue on 21 December 2026. The ledger
          covers the edge hunt; the 2.3 million settings of the Banana DAX screen were judged by their own luck test and are not in it. Twelve older
          rules passed the first door when they were screened again on the certified kit. One of the first thirteen was withdrawn on 22 December 2026 when our own checks found a fault in its test.
          Eight of the twelve are being scored forward so far, on
          months that had not happened when they were frozen. None has passed the money door, which needs t above 3 on data no search chose
          the rule on. For a modest real edge that takes years of forward months.
        </P>
        <P>
          So the fair summary is this. The testers will tell you a great deal about a rule, quickly. My lab tells me less, more slowly, and I
          trust what it says more. It has not yet shown that it can find a rule worth real money.
        </P>
      </Section>

      <Section id="sources" title="Sources">
        <Bullets
          items={[
            <><A href="https://www.metatrader5.com/en/terminal/help/algotrading/testing">MetaTrader 5 help: Strategy testing</A> (tick modes, delays, forward period, visual mode)</>,
            <><A href="https://www.metatrader5.com/en/terminal/help/algotrading/optimization_types">MetaTrader 5 help: Optimization types</A> (full and genetic search, criteria)</>,
            <><A href="https://www.metatrader5.com/en/terminal/help/algotrading/strategy_optimization">MetaTrader 5 help: Strategy optimization</A> (forward passes, agents, cloud network)</>,
            <><A href="https://www.metatrader4.com/en/trading-platform/help/autotrading/tester/tester_parameters">MetaTrader 4 help: Testing parameters</A> (modelling methods, bid history, spread)</>,
            <><A href="https://www.mql5.com/en/articles/1409">MQL5 article: Genetic algorithms in the MetaTrader 4 optimiser</A></>,
            <><A href="https://www.tradingview.com/pine-script-docs/concepts/strategies/">TradingView Pine Script manual: Strategies</A> (broker emulator, bar magnifier, costs, limits)</>,
            <><A href="https://www.tradingview.com/support/solutions/43000666265-how-does-deep-backtesting-work">TradingView help: How Deep Backtesting works</A></>,
            <><A href="https://www.tradingview.com/support/solutions/43000669285-what-s-bar-magnifier-backtesting-mode/">TradingView help: Bar Magnifier</A></>,
          ]}
        />
        <P>
          Tool features are as their makers documented them in December 2026 and may have changed since. Where a document was silent I say
          &quot;not described&quot; and do not claim the feature is absent. The luck test follows White&apos;s reality check and Hansen&apos;s
          test for superior predictive ability; the overfitting figure follows Bailey, Borwein, López de Prado and Zhu. Research record only:
          not financial advice, not an offer of any product or service, and not a review paid for by anyone. Trading CFDs carries a high risk
          of losing money.
        </P>
      </Section>
    </>
  );
}
