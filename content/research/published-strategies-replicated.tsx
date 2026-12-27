import raw from "./replication-batch1.json";
import { CategoryBars, RunningLines } from "@/components/research/charts";
import { Bullets, Chips, Figure, Glossary, IdeaCards, P, Section, Spec, StatsTable, Verdict } from "@/components/research/parts";

// The numbers come from the edge lab's replication runs (hypotheses 117 to 123; tools/mirror/h117.py, h118.py,
// h119_vwap.py, h120_daily.py, h123_btc.py and rep_chartdata.py); the words are mine.
const d = raw as unknown as {
  vwap: { month: string[]; paper: number[]; pepper: number[]; twins: number[]; by_year_points_pct: Record<string, number> };
  vwap18: { month: string[]; paper: number[]; share: number[]; points: number[] };
  daily: Record<"rsi2" | "ibs" | "tt", { by_year: Record<string, number>; by_market: Record<string, number> }>;
  eurusd: { month: string[]; cum_bp: number[]; years: [string, number, number][] };
};
const sign = (x: number, k = 1) => (x > 0 ? "+" : x < 0 ? "−" : "") + Math.abs(x).toFixed(k);
const V = d.vwap, V18 = d.vwap18, E = d.eurusd, TT = d.daily.tt;
const vYears = Object.keys(V.by_year_points_pct);
const ttYears = Object.keys(TT.by_year);
const eYears = E.years.map(([y]) => y);
const sealedFrom = eYears.indexOf("2023 H2");

const terms: [string, string][] = [
  ["bp", "A basis point, a hundredth of a percent of the price. +10 bp on a 20,000 Nasdaq is 20 points."],
  ["t", "How sure we can be the result isn't luck. Around 2 is common by chance when you test many ideas; the bar here is 3."],
  ["Random twins", "The same trades with the timing or the side moved at random: same market, same months, same hold, same costs. If the real rule can't beat them, its rule adds nothing to what the market did anyway."],
  ["Breaks even at", "How many times today's cost the rule can pay before it stops making money. Under 2 leaves little room for a worse fill."],
  ["Sealed months", "Data from July 2023 on that the lab keeps unread, so a rule can get one honest check on months the lab has never scored it on."],
];

export const toc = [
  { id: "why", label: "Why replicate" },
  { id: "method", label: "How I tested" },
  { id: "vwap", label: "1. VWAP trend" },
  { id: "daily", label: "2-4. Daily index classics" },
  { id: "bitcoin", label: "5. Bitcoin overnight" },
  { id: "contest", label: "6. The AI contest winner" },
  { id: "eurusd", label: "Follow-up: EURUSD mornings" },
  { id: "next", label: "What came next" },
  { id: "takeaways", label: "What it teaches" },
];

export function Lede() {
  return (
    <>
      Papers, blogs and YouTube are full of trading rules with a backtest attached. I took six that publish exact rules and numbers,
      rebuilt each one from its own description, and tested it on my data with a real broker&apos;s costs and the same luck guards I
      use on my own ideas. The published figures mostly came out right. The edge didn&apos;t. Trading the Nasdaq-100 around its VWAP
      loses once the spread is charged properly, which I first got wrong. Four made money but not clearly more than luck. The AI contest winner&apos;s book grew, but one of its
      three legs failed, and its best leg, tested on its own on sealed months the lab had not read, earned almost nothing.
    </>
  );
}

export function Body() {
  return (
    <>
      <div role="note" className="flex flex-col gap-2 rounded-xl border border-q-amber bg-q-card p-[clamp(18px,3vw,28px)]">
        <strong className="text-[16px] text-q-amber">Corrected on 27 December 2026</strong>
        <p className="text-[16px] leading-[1.65] text-q-body2">
          This report first said the VWAP rule held up, at +278% after the spread. I had charged too little for the older years. With the same number of points then as
          now, it loses about 21%. The VWAP section, the summary and the takeaways are rewritten. None of the other verdicts changes.
        </p>
        <p className="text-[16px] leading-[1.65] text-q-body2">
          The three daily index rules were charged the same way, and I haven&apos;t redone their figures here. They trade far less often, so it matters less: each average comes out about 0.7 bp a trade lower,
          and Turnaround Tuesday breaks even at about 10 times its costs, not 15.
        </p>
        <p className="text-[16px] leading-[1.65] text-q-body2">
          Some figures may still move a little. I&apos;ve also found that my HistData prices before 2019 are an hour late in the few weeks a year when US and UK clocks are out of step. That touches the daily index
          rules and the EURUSD mornings from 2016 to 2018. It doesn&apos;t touch the VWAP rule or the sealed months, and I don&apos;t expect a verdict to change.
        </p>
      </div>
      <Section id="why" title="Why replicate published strategies">
        <P>
          A published backtest is a claim, not evidence. It usually runs on one data feed, often charges little or nothing for the spread,
          and was picked from many tries its author never shows. Replicating it means writing the rule down exactly as published, then
          asking three questions: does it make what the author says on independent data, does it still make money at what a retail
          broker charges, and does it beat the same trades taken at random?
        </P>
        <P>
          I chose these from a shortlist of public claims that give testable rules and figures: a research paper, three classic index
          rules that trading blogs have tested for years, a quant blog&apos;s Bitcoin rule, and the winner of an AI trading contest on
          YouTube. Ideas I had already tested in earlier reports, like the opening-range breakout, the noise band and the overnight drift,
          were left out.
        </P>
      </Section>

      <Section id="method" title="How I tested">
        <Spec
          rows={[
            ["Order", "Each rule, its costs and its pass mark were written down and committed before any result was read."],
            ["Data", "Nasdaq futures one-minute bars with real volume (Databento NQ), five-minute index bars built from HistData ticks, Dow futures (YM) for the Dow, Binance Bitcoin five-minute bars, OANDA five-minute and one-minute forex candles, and HistData EURUSD ticks."],
            ["Costs", "Pepperstone's median spread at each fill's minute, measured on its 2025-26 accounts, plus its commission on forex and financing for each night an index long is held. Bitcoin pays Binance's 0.10% a side. Where an author states costs (the VWAP paper, the AI contest), those were run too, to check the published figure; otherwise the result before costs is given."],
            ["Fills", "Intraday signals fill at the next bar's open, never the bar that made them. The daily rules and the Bitcoin rule buy at the close that sets them off, as published; the forex rules trade on the clock. For the first five, a lookahead check ran signals on data cut at random times and confirmed they matched the full run."],
            ["Luck guard", "Each rule was set against random twins: the same trades with a random side or a random entry time, at the same costs. To replicate, the first five had to beat their twins with t above 3. The AI contest winner was judged by its own mark, set before the run: the book up with a Calmar ratio above 0.5 on unseen years, and every leg above zero."],
            ["Seal", "Everything stops at June 2023. The months since are sealed and were opened only once, for the EURUSD follow-up below."],
          ]}
        />
        <Glossary items={terms} />
      </Section>

      <Section title="The verdict, at a glance">
        <Verdict
          items={[
            { k: "Replicated", v: "0 of 6", n: "The VWAP trend loses once the spread is charged in points. The other five made money, but none cleared its pass mark: four didn't beat random trades clearly enough, and the contest winner lost on one leg." },
            { k: "VWAP trend after costs", v: "−21%", n: "2018 to June 2023, t −0.30 by day. First published as +278%, on a spread that was too small for the older years." },
            { k: "EURUSD mornings, sealed months", v: "t 0.43", n: "The AI contest's best leg, on 40 sealed months the lab had not read: +0.24 bp a day after costs. Killed." },
          ]}
        />
      </Section>

      <Section id="vwap" title="1. VWAP trend on the Nasdaq-100">
        <Chips items={[{ label: "Published figure reproduced", tone: "plain" }, { label: "Loses after costs", tone: "fail" }, { label: "Corrected 27 December", tone: "plain" }]} />
        <P>
          Zarattini and Aziz&apos;s 2024 paper, &quot;VWAP: The Holy Grail for Day Trading Systems&quot;, reports +671% on QQQ from 2018
          to September 2023, a Sharpe ratio of 2.1 and a 9.4% worst drawdown. The rule is simple:
        </P>
        <Bullets
          items={[
            <><strong>VWAP.</strong> The day&apos;s volume-weighted average price from the 09:30 New York open.</>,
            <><strong>Signal.</strong> At the close of every one-minute bar after the first, be long if the close is above VWAP and short if it is below.</>,
            <><strong>Exit.</strong> Flat one minute before the close. No stop, no target. About 16 trades a day.</>,
          ]}
        />
        <P>
          On Nasdaq futures with the paper&apos;s fills and costs I got +613%, Sharpe 2.09 and a 10.1% drawdown, close to the published
          figures. Then the honest version: fill at the next bar&apos;s open, and pay Pepperstone&apos;s NAS100 spread on every switch
          (a reversal pays a full spread).
        </P>
        <P>
          <strong>What I got wrong.</strong> I took today&apos;s spread as a share of today&apos;s price and used that share on every year. The Nasdaq was around 7,000 in 2018, so
          the rule paid about a quarter of a point a switch where today it pays about one. That gave +278%. When I later checked how spreads move, on indices they mostly stay the same number of
          points as the price rises. Charged that way, the same trades lose 21%, with a worst fall of 55%.
        </P>
        <Figure
          title="The paper's result is real, and the spread takes all of it"
          sub="Account growth at 1x from January 2018 to June 2023, compounded month by month, so the ends differ slightly from the text."
        >
          <RunningLines
            L={{
              month: V18.month,
              series: [
                { label: "Paper fills and costs", values: V18.paper, tone: "muted" },
                { label: "As first published", values: V18.share, tone: "s2" },
                { label: "Same points then as now", values: V18.points, tone: "s1" },
              ],
            }}
          />
        </Figure>
        <P>
          Before the spread it makes 15.9 bp a day across 1,383 days. The spread takes 16.9, so even a slightly tighter one would only break even. It still beats random sides on the same switch times, so the
          signal isn&apos;t empty. It trades about 16 times a day, and that is what sinks it.
        </P>
        <Figure title="2020 to 2022 paid, the other years didn't" sub="Each year's return with the spread in points, compounded, % of the account at 1x. 2016 and 2017 are before the paper's window. 2023 is January to June.">
          <CategoryBars
            labels={vYears}
            values={vYears.map((y) => V.by_year_points_pct[y])}
            unit="%"
            highlight={vYears.map((_, i) => i).filter((i) => V.by_year_points_pct[vYears[i]] > 0)}
          />
        </Figure>
        <P>
          I have no record of what Pepperstone charged before July 2023, so the older years are an estimate, and the truth could sit between the two lines. A rule whose result
          depends on that estimate hasn&apos;t held up.
        </P>
      </Section>

      <Section id="daily" title="2 to 4. Three daily index classics">
        <Chips items={[{ label: "3 rules", tone: "plain" }, { label: "0 replicated", tone: "fail" }, { label: "Turnaround Tuesday came closest", tone: "plain" }]} />
        <P>
          Three mean-reversion rules that trading blogs and books have tested for decades. All three buy weakness at the close and hold for
          a day or a few, longs only. I pooled each one over five indices (US500, NAS100, Dow, DAX and FTSE) from 2016 to June 2023 (US500 and NAS100 to April 2023, where my bars thin out), to give
          it as many trades as the data allows.
        </P>
        <Bullets
          items={[
            <><strong>Connors RSI(2).</strong> Buy at the close when the 2-day RSI is under 5 and the price is above its 200-day average; sell at the first close above the 5-day average.</>,
            <><strong>Internal Bar Strength.</strong> Buy at the close when the close sits in the bottom 20% of the day&apos;s range; sell at the next close.</>,
            <><strong>Turnaround Tuesday.</strong> Buy at Monday&apos;s close after a down Monday; sell at Tuesday&apos;s close.</>,
          ]}
        />
        <P>Costs were the spread at the closing minute plus financing for each night held, at the US policy rate plus 2.5% a year. The twins bought random closes in the same market and year and held them as long.</P>
        <StatsTable
          table={{
            head: ["Rule", "Trades", "After costs", "Winners", "Twins", "t against twins"],
            rows: [
              ["Connors RSI(2)", "135", "+33.0 bp", "76%", "+5.8 bp", "1.71"],
              ["Internal Bar Strength", "1,628", "+5.3 bp", "54%", "+0.3 bp", "1.64"],
              ["Turnaround Tuesday", "747", "+24.4 bp", "57%", "+1.9 bp", "2.65"],
            ],
          }}
        />
        <P>
          All three made money, as their authors say. None beat random closes by enough to rule out luck. RSI(2) has too few trades in
          seven years to judge, and part of what it earns is simply that indices rise. Internal Bar Strength worked on the three US indices
          and lost on the DAX and FTSE.
        </P>
        <Figure title="Turnaround Tuesday: up every year, with 2020 far ahead" sub="Average trade after costs in bp, each year, pooled over five indices. 2023 is January to June.">
          <CategoryBars
            labels={ttYears}
            values={ttYears.map((y) => TT.by_year[y])}
            unit=" bp"
            highlight={ttYears.map((_, i) => i)}
          />
        </Figure>
        <P>
          Turnaround Tuesday came closest. It was up in all five markets and in both halves of the period, and it breaks even at 15 times
          its costs. But t 2.65 misses the bar, and March 2020 alone made about two-fifths of its total. A longer history or more markets
          could settle it either way.
        </P>
      </Section>

      <Section id="bitcoin" title="5. Bitcoin overnight at a 10-day high">
        <Chips items={[{ label: "Published figure reproduced", tone: "plain" }, { label: "Not replicated", tone: "fail" }]} />
        <P>
          Quantpedia&apos;s 2024 article reports over 35% with a 12% worst drawdown from October 2021, out of sample, with no costs stated.
          The rule: on a Friday, Monday or Tuesday, buy Bitcoin at the New York stock market close if it is at or above its price at each
          of the last nine closes, and sell at 10:00 New York the next trading morning.
        </P>
        <StatsTable
          table={{
            head: ["September 2017 to June 2023", "Trades", "Per trade", "Winners", "t"],
            rows: [
              ["Before costs", "177", "+96.3 bp", "", ""],
              ["After Binance's 0.10% a side", "177", "+76.3 bp", "60.5%", "2.25"],
              ["Random longs, same hold, any time in the same year", "", "+38.8 bp", "", ""],
              ["Edge over random longs, trade by trade", "", "+55.4 bp", "", "1.56"],
            ],
          }}
        />
        <P>
          On the article&apos;s own out-of-sample stretch (to June 2023 here) it made +45% before costs with an 8.9% drawdown, close to
          the claim. But random longs with the same hold, started at any time in the same year, made about 40% of the rule&apos;s average, and the same nights without the 10-day-high
          filter made +40 bp a trade. Much of the result is Bitcoin rising in those years; the filter&apos;s own edge is not
          clear of luck.
        </P>
      </Section>

      <Section id="contest" title="6. The AI trading contest winner">
        <Chips items={[{ label: "Book up", tone: "plain" }, { label: "One leg failed", tone: "fail" }, { label: "Not replicated", tone: "fail" }]} />
        <P>
          Revelio Trading ran a contest on YouTube in which four AI models each built a forex strategy on 2012 to 2020 data and were judged
          on 2021 to November 2026. Claude&apos;s won, with a Calmar ratio of 1.53 (yearly return over worst drawdown). The code is public,
          but not the price data, so I rebuilt it on OANDA&apos;s five-minute candles. Its three legs:
        </P>
        <Bullets
          items={[
            <><strong>Yen long.</strong> Buy USDJPY from 09:30 to 09:55 Tokyo on gotobi days (the 5th, 10th, 15th, 20th, 25th and 30th, or the Friday before one that falls on a weekend, when Japanese firms settle in dollars).</>,
            <><strong>Yen short.</strong> Sell USDJPY from 09:55 to 10:30 Tokyo on the same days.</>,
            <><strong>EURUSD short.</strong> Sell EURUSD from 09:00 to 13:00 London every weekday.</>,
            <><strong>Risk.</strong> Stops at 0.5% and 1%, sizes set by each leg&apos;s volatility, and a switch that pauses a leg while its recent results are below zero.</>,
          ]}
        />
        <P>
          I scored it on their training years, 2012 to 2020, and on 2021 to June 2023, the part of their test window before my seal, at their costs (0.1 pip and $3.50 a lot) and at
          Pepperstone&apos;s (its Razor spread and $7 a lot):
        </P>
        <StatsTable
          table={{
            head: ["Costs", "Years", "Yearly return", "Worst drawdown", "Calmar", "t"],
            rows: [
              ["Theirs", "2012 to 2020", "62%", "35%", "1.76", "5.43"],
              ["Theirs", "2021 to June 2023", "70%", "14%", "5.12", "3.74"],
              ["Pepperstone", "2012 to 2020", "41%", "42%", "0.99", "4.21"],
              ["Pepperstone", "2021 to June 2023", "53%", "14%", "3.83", "3.20"],
            ],
          }}
        />
        <P>
          The book grew at both cost levels, and it breaks even at about 2.25 to 2.9 times Pepperstone&apos;s costs. But the pass mark, set
          before the run, needed the book up with a Calmar above 0.5 and every leg above zero on the unseen years, and the 25-minute yen long lost at both cost levels; it has been
          below zero since 2022. The other two legs carried it: after Pepperstone&apos;s costs the yen short made +1.8 bp a trade and the EURUSD short
          +2.5 bp (t 2.95 and 3.24 at the contest&apos;s costs). It also runs at about 17 times leverage on the yen long, and its
          windows were picked by an AI after many tries on 2012 to 2020, the best of four contestants. So: not replicated, and not something to trade as published.
        </P>
      </Section>

      <Section id="eurusd" title="Follow-up: selling EURUSD every morning">
        <Chips items={[{ label: "One sealed read", tone: "plain" }, { label: "t 0.43", tone: "fail" }, { label: "Killed", tone: "fail" }]} />
        <P>
          The contest&apos;s EURUSD short was the surprise. An earlier test of mine, a dollar long against three currencies across the
          whole London day, had found nothing, yet EURUSD alone from 09:00 to 13:00 London looked strong. So I gave it a test of its own,
          with no stop, no switch and no sizing: sell at 09:00 London every weekday and buy back at 13:00, charged Pepperstone&apos;s spread
          and commission (about 0.7 bp a day).
        </P>
        <P>
          On 2016 to June 2023 it made +2.11 bp a day after costs, t 4.29, and every year was up on HistData. Those years had already been
          looked at, so they couldn&apos;t judge it. The judge was July 2023 to October 2026, sealed until then and read once, with the
          pass mark fixed first: t above 3 after costs, beating random four-hour shorts in the same months, and above zero on a second
          feed.
        </P>
        <Figure title="Strong on the years already seen, flat on the sealed ones" sub="Running total after Pepperstone's costs, bp of EURUSD, one trade a weekday, HistData ticks. The shaded years had been read before the test.">
          <RunningLines
            L={{ month: E.month, series: [{ label: "EURUSD short, 09:00 to 13:00 London", values: E.cum_bp, tone: "s1" }] }}
            unit=" bp"
            shadeTo="2023-07"
            shadeLabel="Already read"
          />
        </Figure>
        <Figure title="Average day, by year" sub="After Pepperstone's costs. The sealed months are in blue: 2023 is split at the seal, and 2026 runs to October.">
          <CategoryBars
            labels={eYears}
            values={E.years.map(([, v]) => v)}
            unit=" bp"
            highlight={eYears.map((_, i) => i).filter((i) => i >= sealedFrom)}
          />
        </Figure>
        <P>
          On the sealed months it made +0.24 bp a day after costs over 850 trades, t 0.43, and +0.21 on OANDA&apos;s prices. Before costs
          it made about a third of what it made before, and the commission took nearly all of that. It breaks even at 1.35 times
          today&apos;s cost. In my rebuild of the contest, 2022, the dollar&apos;s big year, gave about 60% of what this leg made on 2021 to mid-2023. The idea is
          closed, and its sealed months are spent: no other exit or filter on these mornings gets to see them.
        </P>
        <P>
          One correction: I first called these months &quot;nobody has scored&quot;. The contest published its own results to November
          2026, this leg included, so they had a public look. I recorded that and set the rule aside for this test; the kill doesn&apos;t
          depend on it.
        </P>
      </Section>

      <Section title="Every claim I tested">
        <IdeaCards
          items={[
            { title: "VWAP trend, Nasdaq-100", data: "NQ futures, 2018 to June 2023", stats: [["After costs", "−21%"], ["t", "−0.30"], ["First published", "+278%"]], verdict: "Not replicated" },
            { title: "Connors RSI(2)", data: "Five indices, 2016 to June 2023", stats: [["Trades", "135"], ["Per trade", "+33.0 bp"], ["vs twins", "1.71"]], verdict: "Not replicated" },
            { title: "Internal Bar Strength", data: "Five indices, 2016 to June 2023", stats: [["Trades", "1,628"], ["Per trade", "+5.3 bp"], ["vs twins", "1.64"]], verdict: "Not replicated" },
            { title: "Turnaround Tuesday", data: "Five indices, 2016 to June 2023", stats: [["Trades", "747"], ["Per trade", "+24.4 bp"], ["vs twins", "2.65"]], verdict: "Not replicated" },
            { title: "Bitcoin overnight, 10-day high", data: "Binance BTC, 2017 to June 2023", stats: [["Trades", "177"], ["Per trade", "+76.3 bp"], ["vs twins", "1.56"]], verdict: "Not replicated" },
            { title: "AI contest winner", data: "OANDA forex, 2012 to June 2023", stats: [["Calmar unseen", "3.83"], ["Yen long", "below 0"], ["Legs up", "2 of 3"]], verdict: "Not replicated" },
            { title: "EURUSD morning short", data: "Sealed months, July 2023 to Oct 2026", stats: [["Trades", "850"], ["Per day", "+0.24 bp"], ["t", "0.43"]], verdict: "Killed" },
          ]}
        />
      </Section>

      <Section id="next" title="What came next">
        <P>
          Oil inventories, big news days, Bitcoin&apos;s weekend gaps and the Silver Bullet were next on the list. They&apos;re tested now, with more
          famous rules beside them, and the results will go here whichever way they fell.
        </P>
      </Section>

      <Section id="takeaways" title="What it teaches">
        <Bullets
          items={[
            <><strong>Most published figures reproduce.</strong> Five of the six made money on my data after costs, and the VWAP and Bitcoin rules came close to their authors&apos; numbers. The trouble is rarely the arithmetic.</>,
            <><strong>Making money isn&apos;t the same as having an edge.</strong> Indices and Bitcoin rose in these years. A rule that buys them often makes money for that reason alone, and only random twins show how much of the result is the rule.</>,
            <><strong>Charge the real spread.</strong> The VWAP rule lost its whole paper return to the spread, and I missed it the first time by charging older years too little. The EURUSD short lost nearly all of its sealed-month gain to commission.</>,
            <><strong>Years someone chose on don&apos;t judge.</strong> The EURUSD short looked like t 4.3 on 2016 to mid-2023, years already looked at, and was t 0.4 on the sealed months after them. That is why the lab keeps sealed months and spends them once.</>,
          ]}
        />
        <p className="mt-2 border-t border-q-line pt-5 text-[13px] leading-[1.6] text-q-muted">
          Data: Databento NQ and YM one-minute bars; HistData ticks (Dukascopy on a few DAX months); Binance BTCUSDT five-minute bars; OANDA forex candles.
          Costs from Pepperstone UK&apos;s recorded spreads, 2025-26. Rules from the authors&apos; own paper, articles and code. Every rule
          and pass mark was written down before it was tested. Research, not financial advice: past results don&apos;t promise future ones.
        </p>
      </Section>
    </>
  );
}
