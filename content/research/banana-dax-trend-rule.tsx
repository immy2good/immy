import raw from "./banana-dax-trend-rule.json";
import { GrowBars, TradeReplay, type Trade } from "@/components/research/banana-anim";
import { LuckLines, PairSplit, TrailMap } from "@/components/research/dax-anim";
import { Bullets, Chips, Figure, Fold, H3, Lessons, P, Section, Spec, StatsTable, Verdict } from "@/components/research/parts";

// Numbers from the edge lab's hypothesis 193 (docs/reports/h193.md; registry T-d132f991ce): pairs and trails from
// patterns.json, example trades from its trade file, the luck lines from luck_lines.py's own draws. The older rule's
// figures are hypotheses 156 (corrected), 157 and 161.
const d = raw as unknown as { real: number[]; luck: number[][]; trail: number[][]; ex: Trade[] };

export const toc = [
  { id: "learned", label: "What I learned" },
  { id: "rule", label: "The best setting" },
  { id: "trades", label: "See it trade" },
  { id: "luck", label: "The running total" },
  { id: "sure", label: "How sure I am" },
  { id: "next", label: "What's next" },
  { id: "detail", label: "The detail" },
];

export function Lede() {
  return (
    <>
      I tried 58,914 ways to trade my Banana setup on the 5-minute DAX, from 2016 to June 2023. The settings that gave trades room did better, and
      that held in both halves of those years. The single best setting made money, but no more than luck would find in a search this big, so
      it isn&apos;t proven.
    </>
  );
}

export function Body() {
  return (
    <>
      <section className="border-t border-q-line">
        <div className="mx-auto flex max-w-[880px] flex-col gap-5 px-[clamp(20px,4vw,48px)] py-[clamp(40px,5vw,64px)]">
          <Chips items={[{ label: "Not proven" }, { label: "Being watched on new trades" }]} />
          <Verdict
            items={[
              { k: "Settings tried", v: "58,914", n: "on real DAX ticks, after the spread" },
              { k: "Best setting", v: "+159R", n: "over 970 trades, 2016 to June 2023" },
              { k: "Luck does as well", v: "55 in 100", n: "searches of the same size with no edge at all" },
            ]}
          />
          <p className="text-[14px] leading-[1.6] text-q-muted">R is the risk on one trade. A loss at the first stop is about −1R, and +3R is a win three times that size.</p>
          <p className="rounded-xl border border-q-edge bg-q-band p-4 text-[14px] leading-[1.6] text-q-muted">
            <strong className="text-q-fg">This page replaces an older one, corrected on 27 December 2026.</strong> It used to say an earlier Banana rule had held up on
            2011 to 2015. Some of those prices were an hour late. With the hours put right, the rule narrowly missed one of its three marks, so I no longer
            count it as a lead. <a href="#older" className="text-q-blue underline-offset-4 hover:underline">What changed</a>
          </p>
        </div>
      </section>

      <Section id="learned" title="What I learned">
        <P>Each line compares settings that are the same except for one thing, and counts how often the change did better.</P>
        <Lessons
          title="Held up in both halves of the years"
          tone="pass"
          items={[
            { did: "A wider first stop did better.", text: "Putting it 1 ATR beyond the signal candle beat a stop just beyond the candle in 99.9% of pairs, by 0.048R a trade. About three quarters of that is because the spread is a smaller share of a wider stop." },
            { did: "A trail 4 ATR behind helped a little. Tight ones hurt.", text: "Trailing 4 ATR behind, started anywhere from the entry to +2R, beat no trail in 69% to 84% of pairs. Trailing 5 ATR behind did not hold in the second half, and 1 or 1.5 ATR behind, started by +1R, won only 2% to 8%." },
            { did: "Taking part of the profit early cost money.", text: "Closing half at 1R lost to closing nothing in 99% of pairs. All 12 ways of closing in parts did worse than none." },
            { did: "Letting winners run did better.", text: "No target beat a 2R target in 81% of pairs." },
            { did: "The morning was enough.", text: "Leaving the afternoon out won 76% to 87% of pairs, against each of the 12 afternoon sessions I tried. It held in both halves against 11 of them." },
          ]}
        />
        <Lessons
          title="Looked good, then faded"
          tone="fail"
          items={[
            { did: "The 13/34 trend filter.", text: "It won 85% of pairs up to 2019, then 49% since." },
            { did: "Moving the stop to break-even at 1R.", text: "It won 68%, then 33%." },
          ]}
        />
        <Figure title="Did it work in both halves?" sub="How often each change beat the alternative. In the first four years all seven look like good ideas. Press the button to see the years after.">
          <PairSplit
            rows={[
              { label: "Stop 1 ATR beyond the candle, over just beyond it", early: 92, late: 99.9 },
              { label: "Closing nothing early, over half at 1R", early: 94, late: 96 },
              { label: "No afternoon, over trading 14:00 to 17:30", early: 89, late: 72 },
              { label: "Trail 4 ATR behind from +1R, over no trail", early: 84, late: 69 },
              { label: "No target, over a 2R target", early: 75, late: 72 },
              { label: "13/34 trend filter, over my EA's own", early: 85, late: 49 },
              { label: "Break-even at 1R, over none", early: 68, late: 33 },
            ]}
          />
        </Figure>
        <Figure title="Where the trail works: 4 ATR behind" sub="Per cent of pairs in which each trail beat no trail. Down: when the trail starts. Across: how far behind price it follows.">
          <TrailMap cells={d.trail} />
        </Figure>
        <P>
          <strong>These lines describe the past. They don&apos;t prove an edge.</strong> The pairs share the same few thousand trades, so winning 99.9% of pairs doesn&apos;t mean
          being 99.9% sure. The fair test is other markets and new trades.
        </P>
      </Section>

      <Section id="rule" title="The best setting: a morning breakout with room to run">
        <Spec
          rows={[
            ["Trend", "The 13 average at least one ATR above the 34 for a buy, or below it for a sell."],
            ["Signal", "One of my EA's four Banana candle patterns closes on the 5-minute DAX, from 09:00 to 12:00 Frankfurt."],
            ["Entry", "A stop order just beyond the signal candle, good for one candle."],
            ["Stop", "One ATR beyond the candle. It moves to the entry price at +1R."],
            ["Exit", "Three of the patterns have no target and trail 3 ATR behind from +3R. The fourth, B2, aims for 10R, closes a quarter at 3R and follows the 55 average from +1R."],
            ["Day end", "Anything still open closes at 17:30 Frankfurt."],
            ["After a loss", "No new trade for 60 minutes."],
          ]}
        />
        <P>
          It uses three things that faded in the second half: the trend filter, the break-even move and its own trail (3 ATR behind from +3R won 65% of
          pairs, then 41%). B2 also closes part early, which lost in the pairs. The search picks the setting with the best score over all the years, and
          that is one more reason not to trust it yet.
        </P>
      </Section>

      <Section id="trades" title="See it trade">
        <P>
          Three in four trades lose or go nowhere. A tenth of the trades made +424R between them, and the rest lost 265R, so the big winners are the
          whole result.
        </P>
        <Figure title="Four real trades, chosen by rule and not by eye" sub="The biggest win, the middle one of the day-end winners, a break-even, and the middle one of the full losses by date. Entry in blue, first stop in dashed red, the stop at break-even in white. The later trail isn't drawn.">
          <TradeReplay trades={d.ex} names={["Biggest win", "Day-end winner", "Break-even", "Full loss"]} clock="Frankfurt time" />
        </Figure>
      </Section>

      <Section id="luck" title="A nice line, and why it isn't enough">
        <P>
          The blue line is the best setting, after the spread. It climbs. But I picked it from 58,914, and the best of that many nearly always climbs.
          So I took the edge out of every setting, shuffled the days and picked the best again, eight times. Those are the grey lines.
        </P>
        <Figure title="The best real setting beside eight lucky ones" sub="Running total in R, after costs. Every grey line comes from settings with no edge at all." legend={[{ label: "The best real setting", kind: "s1line" }]}>
          <LuckLines real={d.real} luck={d.luck} />
        </Figure>
        <P>
          All eight finish in profit. One ends level with the real line and one far above it. The full luck test is stricter than this picture, because it also mixes the
          best pieces together again as the real search did.
        </P>
        <H3>Year by year</H3>
        <GrowBars
          max={43}
          rows={[
            { label: "2016", value: 0.87, text: "+0.9R" },
            { label: "2017", value: 25.22, text: "+25.2R" },
            { label: "2018", value: 15.45, text: "+15.5R" },
            { label: "2019", value: 39.42, text: "+39.4R" },
            { label: "2020", value: 30.74, text: "+30.7R" },
            { label: "2021", value: 5.32, text: "+5.3R" },
            { label: "2022", value: 42.94, text: "+42.9R" },
            { label: "2023", value: 0.98, text: "−1.0R", tone: "dn" },
          ]}
        />
        <P>2023 is the first half only. These are the years the setting was chosen from, so they can&apos;t count as evidence for it.</P>
      </Section>

      <Section id="sure" title="How sure I am: not very, about the setting">
        <Bullets
          items={[
            <><strong>Luck finds one as good more than half the time.</strong> In 1,000 made-up histories with no edge, the same search found a best setting at least this good in 55 of every 100.</>,
            <><strong>No year was kept back.</strong> The setting was chosen on all of these years. This search could only find a candidate. It was never able to pass one.</>,
            <><strong>I had searched these years before.</strong> An earlier screen tried 2.3 million Banana settings on the same DAX years and failed its own luck test.</>,
            <><strong>Not every mix was tried.</strong> Hours, exits and filters were each searched on their own, and only the best five of each were combined.</>,
            <><strong>MetaTrader hasn&apos;t checked every part.</strong> My EA doesn&apos;t have the 13/34 filter, the 1 ATR stop or an exit for each pattern yet.</>,
            <><strong>The chart changes in 2019.</strong> Before then the DAX ticks cover the German day only. After it they run overnight, so the averages see a different chart.</>,
          ]}
        />
      </Section>

      <Section id="next" title="What's next">
        <Bullets
          items={[
            <><strong>Three markets that had no say.</strong> The same setting, unchanged, on the FTSE 100, US30 and NAS100. If it holds there too, that is stronger than anything on this page.</>,
            <><strong>New DAX trades.</strong> The setting is frozen and watched from 28 December 2026. New trades are the only thing that can test it on the DAX. I check them at the end of 2027 and stop there if they lose money. Otherwise the final answer comes at the end of 2030.</>,
          ]}
        />
        <P>I&apos;ll update this page when either has an answer.</P>
      </Section>

      <Section id="detail" title="The detail">
        <Fold title="How the search was run">
          <Spec
            rows={[
              ["Data", "Real DAX bid and ask ticks, January 2016 to June 2023: HistData with its clock faults mended, and Dukascopy from June 2020."],
              ["Costs", "Pepperstone's usual spread for that minute of the day. No trade is held overnight."],
              ["Searched", "Hours, patterns, trend filter, order life, first stop, target, break-even, 63 trails, 13 ways to close in parts, and the EA's other filters."],
              ["Fixed", "The 5-minute chart, weekdays, the lengths of the ATR and the averages, order type and small buffers. This page says nothing about them."],
              ["Pairs", "Only settings with 200 trades or more. 34,086 of the 58,914 gave different results."],
              ["Luck test", "1,000 histories with the edge taken out, repeating every step of the search. The best score was 2.82. Half the time luck's best was 2.90 or more."],
              ["Record", "Test 193 in my lab. The list and the marks were written down before the run, and it ran once, on 27 December 2026. The pair counts were made afterwards."],
            ]}
          />
        </Fold>
        <Fold title="The best setting's full figures">
          <StatsTable
            table={{
              head: ["On the years it was chosen from", "Value"],
              rows: [
                ["Trades", "970"],
                ["Net profit", "+159.0R"],
                ["Average a trade", "+0.164R"],
                ["Costs paid", "30.4R"],
                ["Win rate", "24.3%"],
                ["Average win / loss", "2.68R / −0.65R"],
                ["Profit factor", "1.34"],
                ["Longest losing run", "16 trades"],
                ["Deepest fall", "15.6R"],
                ["Deepest fall with the trades reshuffled, risking 1% a trade", "17% to 34%"],
                ["Sharpe (daily, annualised)", "1.05"],
              ],
            }}
          />
          <StatsTable
            table={{
              head: ["Pattern (trades)", "Average", "PF"],
              rows: [["B1 (359)", "+0.127R", "1.27"], ["B2 (201)", "+0.105R", "1.22"], ["B3 (120)", "+0.344R", "1.75"], ["Seed (290)", "+0.176R", "1.33"]],
            }}
          />
        </Fold>
        <Fold title="What changed about the older rule">
          {/* Inside the fold, so the link at the top of the page opens it. */}
          <div id="older" className="flex scroll-mt-[150px] flex-col gap-5">
            <P>
              The page first published on 21 December said an earlier Banana rule had cleared its marks on DAX 2011 to 2015, years no test had read. On 27 December I found that
              some of those prices stood an hour late for about three weeks a year. I put the hours right and ran the same test again, once.
            </P>
            <StatsTable
              table={{
                head: ["2011 to 2015", "Before", "Corrected"],
                rows: [
                  ["Trades", "1,029", "1,013"],
                  ["Average a trade (needed above 0)", "+0.141R", "+0.131R"],
                  ["t-score (needed 2)", "2.51", "2.37"],
                  ["t-score against random entries (needed 2)", "2.21", "1.97"],
                  ["Average at 1.5 times the spread (needed above 0)", "+0.122R", "+0.112R"],
                ],
              }}
            />
            <P>
              A t-score says how far a result stands from luck, and higher is better. The miss is small, but the mark was set before the test, so it stands. Two more things are worth knowing. Filled on real
              ticks it makes +0.103R a trade, because the one-minute prices I used were kind to it. And in a one-off check for my EA on July 2023 to November 2026, months
              earlier Banana tests had already used, it made +0.039R a trade, too little to tell from luck. That is weak evidence against the rule.
            </P>
            <P>The skip filters that page called &quot;in progress&quot; didn&apos;t help either. That test ended on 21 December.</P>
          </div>
        </Fold>
        <p className="border-t border-q-line pt-5 text-[13px] leading-[1.6] text-q-muted">
          Research on past prices from my own lab. Not advice, not an offer and not a forecast. Trading CFDs carries a high risk of losing money.
        </p>
      </Section>
    </>
  );
}
