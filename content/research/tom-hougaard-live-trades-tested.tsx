import raw from "./tom-hougaard-live-trades-tested.json";
import { GrowBars } from "@/components/research/banana-anim";
import { AccountClimb, CopyTrade, RaceOf201, SpotTom, type Account, type Copied, type Race } from "@/components/research/hougaard-anim";
import { CategoryBars } from "@/components/research/charts";
import { Bullets, Chips, Figure, H3, P, Section, Spec, StatsTable, Steps, Verdict } from "@/components/research/parts";

// Numbers from the edge lab's hypothesis 187 (docs/reports/h187.md) and the audit of his posts and 2025 streams. The words are mine.
type Finish = { tom: number; median: number; ahead: number; best: number; worst: number; up: number };
// First entries in FTSE and DAX, July 2023 on, by five-minute slot from 08:00 London (1,056 in all).
const morning = [51, 109, 93, 61, 104, 80, 119, 79, 61, 42, 47, 28, 52, 23, 15, 12, 26, 8, 8, 5, 6, 11, 9, 7];
const slot = (i: number) => `${String(8 + Math.floor(i / 12)).padStart(2, "0")}:${String((i % 12) * 5).padStart(2, "0")}`;

// Read from the broker page he shows on stream; "hidden" where his order window covered the row.
const BROKER = [
  ["21 Apr, Dow buy", "+£3,112", "£100", "+31.1"],
  ["2 Jun, FTSE buy", "+£1,920", "£300", "+6.4"],
  ["23 Jun, Dow sell", "+£1,584", "£4", "+396.1"],
  ["19 May, FTSE", "+£1,011", "hidden", "hidden"],
  ["5 Jun, FTSE buy", "+£869", "£20", "+43.5"],
  ["5 Jun, Dow buy", "−£414", "£4", "−103.6"],
  ["5 Jun, Nasdaq buy", "−£529", "£6", "−88.2"],
  ["4 Jun, DAX buy", "−£613", "£5", "−122.7"],
  ["2 Jun, FTSE sell", "−£720", "£300", "−2.4"],
  ["2 Jun, Nasdaq buy", "−£1,898", "£25", "−75.9"],
];

const d = raw as unknown as { race: Race & { hour: Finish; close: Finish }; ex: Copied[]; extremes: Copied[]; acct: Account };

const A = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a className="text-q-blue underline-offset-4 hover:underline" href={href}>{children}</a>
);

export const toc = [
  { id: "game", label: "Spot the real trader" },
  { id: "race", label: "The race" },
  { id: "account", label: "£10,000 to £40,000" },
  { id: "camera", label: "On and off camera" },
  { id: "posts", label: "His posts, scored" },
  { id: "habits", label: "How he trades" },
  { id: "rules", label: "Does he follow his rules?" },
  { id: "robot", label: "Tom as a robot" },
  { id: "limits", label: "What this can't tell you" },
  { id: "thanks", label: "Thank you, Tom" },
];

export function Lede() {
  return (
    <>
      Tom Hougaard posts his trades live, for free, with the stop on them, while the market is still moving. Few people do that. So I
      did what any curious person with a lab would do: I copied 2,383 of them, built 200 imaginary traders who enter at random, and raced
      them. Then I went through 19,667 posts on his channel and six months of his broker screen to see how he really trades.
    </>
  );
}

export function Body() {
  const { hour, close } = d.race;
  return (
    <>
      <section className="border-t border-q-line">
        <div className="mx-auto flex max-w-[880px] flex-col gap-5 px-[clamp(20px,4vw,48px)] py-[clamp(40px,5vw,64px)]">
          <Verdict
            items={[
              { k: "Where Tom finished", v: `${hour.ahead + 1}rd of 201`, n: "copying his first entries for an hour, against 200 random versions of the same trades" },
              { k: "His account, on his screen", v: "×4", n: "£10,005 to £40,007 from 6 January to 30 June 2025, with £6,685 of transfers out on top" },
              { k: "Edge in the entries alone", v: "None found", n: "a big one would almost surely have shown; a small one could still be hiding" },
            ]}
          />
          <p className="rounded-xl border border-q-edge bg-q-band p-4 text-[14px] leading-[1.6] text-q-muted">
            <strong className="text-q-fg">Software, not advice.</strong> This is a record of past research run in my own lab. It is not a
            recommendation to trade, or to copy or avoid anyone. I have no connection with Tom Hougaard, and he had no part in this report.
          </p>
        </div>
      </section>

      <Section id="game" title="Spot the real trader">
        <P>
          This is part two. In part one, <A href="/research/hougaard-school-run-tested">Tom Hougaard&apos;s School Run, tested</A>, I tried the
          breakout rules he has written down in 562 variations. A fair complaint about that report: Tom doesn&apos;t trade like a rulebook. So
          this time I tested what he does.
        </P>
        <P>
          Before any results, a game. One of these four lines is Tom: every first entry he posted, copied with his own stop and closed an hour
          later. The other three took the same trades, same market, same direction, same stop, but got in at a random moment on a nearby day.
        </P>
        <Figure title="Which one is Tom?" sub="Running total after costs, 2020 to June 2023, in R. 1R is the distance to his stop, so −1R is one normal loss.">
          <SpotTom D={d.race} />
        </Figure>
        <P>Not obvious, is it? Hold that thought.</P>
      </Section>

      <Section id="race" title="The race: Tom against 200 coin tossers">
        <P>
          Here is a trade being copied. He posts, we get in at the first price after the post, we pay the spread, and we use his stop. These
          three are from the DAX in 2022, picked by rule and not by eye: the year&apos;s first full loss, the one that ended closest to
          nothing, and the best.
        </P>
        <Figure title="Copying a trade" sub="Entry in blue, his stop dashed red. We close after an hour if the stop hasn't closed it first.">
          <CopyTrade trades={d.ex} />
        </Figure>
        <H3>His three best and three worst</H3>
        <P>
          Out of all 2,383 copied trades. The best three are all shorts that caught a proper slide. The Dow one went on about four minutes before the Fed&apos;s Jackson Hole speech. The worst three are small by comparison,
          because the stop does its job: the unluckiest of the lot lost 1.44R.
        </P>
        <Figure title="The best and the worst" sub="Same rules as above: his entry and his stop, my exit after an hour. I left out one FTSE loss of 1.32R, because my price data has a four-minute hole just before its stop.">
          <CopyTrade trades={d.extremes} names={d.extremes.map((e) => `${e.market} ${e.r < 0 ? "−" : "+"}${Math.abs(e.r).toFixed(1)}R`)} />
        </Figure>
        <P>
          Now do that 2,383 times, and let 200 imaginary traders run alongside. Each one takes all of Tom&apos;s trades with his market,
          direction and stop, at the same hour of the day. The only thing they lack is Tom&apos;s choice of day and moment. If his timing is worth something,
          he should pull away from the pack.
        </P>
        <Figure title="Tom and the 200" sub="Running total after costs in R, out after an hour. Each grey line is one random version of the same trades. The few trades from 2020 are bunched at the left edge.">
          <RaceOf201 D={d.race} />
        </Figure>
        <P>
          <strong>Tom finishes {hour.ahead + 1}rd out of 201.</strong> Better than most, and well inside what luck does. If I hold every trade to
          the close instead of an hour, he finishes {close.ahead + 1}th. With the one-hour exit, an edge worth 0.12 of his stop on each trade would have put him ahead of all 200.
        </P>
        <StatsTable
          table={{
            head: ["Average per trade, after costs", "Tom", "Random", "Tom better by", "Likely range"],
            rows: [
              ["Out after an hour", "−0.03R", "−0.04R", "+0.02R", "−0.06 to +0.09"],
              ["Out at the close", "+0.03R", "0.00R", "+0.03R", "−0.11 to +0.17"],
            ],
          }}
        />
        <P>
          Both gaps score a t of 0.45. The pass mark was 1.76, measured on random entries before I opened his results. The test could
          see well enough: a real edge of 0.12R would have beaten that mark 97% of the time, and one of 0.07R 62% of the time.
        </P>
        <P>
          Look at the average random trader too. After an hour they are down 0.04R a trade, which is roughly the spread. The pack drifts
          downhill because everyone pays to play, and only {hour.up} of the 200 finish above zero.
        </P>
        <H3>The fine print, for the people who check</H3>
        <Spec
          rows={[
            ["Trades", "2,383 first entries on 443 days: DAX 871, Dow 725, FTSE 450, Nasdaq 337. Nearly all from 2021 to June 2023. Adds are not counted as entries."],
            ["Left out", "216 with no stop I could read, 64 posted under an hour before the close, 111 edited over two minutes later, 137 with gaps in my price data."],
            ["Prices", "Tick data from HistData and Dukascopy. Costs are Pepperstone's spread, about 0.05R a trade. For these years that is an estimate."],
            ["Fairness", "The rules, the pass mark and the code were fixed before any result was read. The test ran once. No second go by market or by year."],
            ["Gap", "Before 2021 he wrote his posts in a looser style my reader can't follow, so those years are nearly absent."],
            ["Missing", "12% of the message numbers in the period are missing. They may be deleted posts, photos or system messages. I can't tell which."],
          ]}
        />
      </Section>

      <Section id="account" title="£10,000 to £40,000, on camera">
        <P>
          In January 2025 Tom started a public challenge with a £10,000 account. In part one I wrote that I had found no broker statement and
          that the claim was his word. <strong>That was too harsh, and I&apos;ve corrected it.</strong> He opens his broker page on stream. I
          went through 156 streams and could read the balance on 67 days.
        </P>
        <Figure title="The account on his own screen" sub="Last balance visible each day, open trades included where shown. Amber marks are transfers out: seven of them, £6,685 in total." legend={[{ label: "Balance", kind: "s1line" }, { label: "Transfer out", kind: "s2" }]}>
          <AccountClimb A={d.acct} />
        </Figure>
        <P>
          I read 763 trades off that page. On every fully visible row the price move times the stake equals the profit shown. It is still his
          screen and not an audited statement, but the growth is there to see.
        </P>
      </Section>

      <Section id="camera" title="The best bits happened off camera">
        <P>
          Here is the twist. The trades he posted live made some money. The bigger money came from trades opened when he wasn&apos;t streaming.
        </P>
        <Figure title="Where the profit I could read came from" sub="January to June 2025. Parts of one trade are counted together, and 13 trades with hidden details are left out.">
          <GrowBars
            wide
            max={13253}
            rows={[
              { label: "Live, posted", value: 3240, text: "£3,240", tone: "s1" },
              { label: "Live, unposted", value: 1271, text: "£1,271", tone: "s1" },
              { label: "Off, posted", value: 113, text: "£113", tone: "s2" },
              { label: "Off, unposted", value: 13253, text: "£13,253", tone: "s2" },
            ]}
          />
        </Figure>
        <StatsTable
          table={{
            head: ["", "Trades", "Winners"],
            rows: [["Live and posted", "284", "61%"], ["Live, not posted", "105", "61%"], ["Off camera, posted", "3", "67%"], ["Off camera, not posted", "297", "69%"]],
          }}
        />
        <P>
          Two things stand out. The live trades he didn&apos;t post won just as often as the ones he did, so <strong>I see no sign of him
          hiding live losers</strong>. And someone copying the channel would still have missed most of the profit I could see. That matters if
          you were planning to be a passenger.
        </P>
        <H3>Better trades, or bigger stakes?</H3>
        <P>Mostly a few long winners and a few big bets. The typical trade was no better off camera.</P>
        <StatsTable
          table={{
            head: ["", "Live", "Off camera"],
            rows: [
              ["Winners", "61%", "70%"],
              ["Middle trade", "4.4 points", "4.0 points"],
              ["Average trade", "3.3 points", "15.8 points"],
              ["Profit at his real stakes", "£4,512", "£13,355"],
              ["Profit if every trade were £1 a point", "£1,294", "£4,684"],
            ],
          }}
        />
        <Bullets
          items={[
            <><strong>Ten closes did the heavy lifting.</strong> The ten best made £10,683, or 58% of the visible profit. The ten worst lost £5,422.</>,
            <><strong>One evening in April.</strong> On 21 April he had £100 a point on the Dow and made £3,112 in under 15 minutes.</>,
            <><strong>The big swings.</strong> Stakes of £50 a point or more brought in £6,207, all off camera. The largest was £300 a point on the FTSE with about £33,000 in the account. An 11-point move the wrong way would have cost a tenth of it. I could see no stop on those trades, which doesn&apos;t mean he had none.</>,
            <><strong>On camera he is careful.</strong> The posted stop risked about 0.8% of the account, and rarely more than 1.6%.</>,
            <><strong>He doesn&apos;t chase.</strong> After a loss, his next stake in the same market was usually the same size.</>,
            <><strong>It could still be luck.</strong> Measured as a share of price, a gap this big between live and off-camera trades turns up by chance about 16% of the time.</>,
          ]}
        />
        <H3>His best and worst five</H3>
        <P>
          These are his own trades with his own exits, read from the broker page he shows on stream. Stakes are in pounds a point, and parts of one trade are added together.
          There are no candles here, because 2025 prices are sealed in my lab for future tests.
        </P>
        <StatsTable
          table={{
            head: ["Opened, 2025", "Result", "Stake", "Points"],
            rows: BROKER,
          }}
        />
        <P>
          And a hole I can&apos;t fill: about half of the account&apos;s gain, some £18,100, is not in the rows I could read. His history page shows ten trades at a time, so busy stretches leave gaps. I can&apos;t say what filled them, so I won&apos;t guess.
        </P>
      </Section>

      <Section id="posts" title="His posts, scored by his own stop">
        <P>
          The race used my exits. This part uses his. From July 2023 to December 2024 he posted 1,528 entries, and I could work out how 77% of
          them ended. The low end of each range assumes the unknown ones ended at his last posted stop. The high end assumes they did as well as
          similar trades on his 2025 broker page.
        </P>
        <StatsTable
          table={{
            head: ["Average result, in R", "Low end", "High end"],
            rows: [
              ["First entries", "−0.08", "+0.04"],
              ["Adds to a trade", "−0.10", "+0.36"],
              ["Everything", "−0.09", "+0.10"],
            ],
          }}
        />
        <P>
          The best check is the 278 posted trades I could match to his broker page. They average +0.07R, with a likely range of −0.02 to +0.16.
          Promising, and not proof.
        </P>
        <Bullets
          items={[
            <><strong>First entries are flat.</strong> A different period and his exits instead of mine, and the same answer as the race.</>,
            <><strong>Adds are the interesting bit.</strong> They look better, but nearly half their results are unknown. If I were hunting for Tom&apos;s edge, I&apos;d start there.</>,
            <><strong>No magic hour.</strong> No market, weekday or month is reliably good. 09:00 to 10:00 looks best, but more than half of that comes from one day, 2 January 2024.</>,
            <><strong>The gains come in lumps.</strong> The ten best days out of 228 made more than the whole period&apos;s known total. Skip a few and you have a different story.</>,
            <><strong>2025 and 2026 can&apos;t be judged from posts.</strong> More than half of the results are missing, and the missing ones lean towards winners.</>,
          ]}
        />
      </Section>

      <Section id="habits" title="How he trades, and how it has changed">
        <P>Same man, different style. He now uses wider stops, adds more and protects trades less often. The 2026 column leaves out June to August, which I&apos;ve kept unread for a future test.</P>
        <StatsTable
          table={{
            head: ["Habit", "2023", "2024", "2025", "2026"],
            rows: [
              ["Trades with at least one add", "27%", "18%", "32%", "41%"],
              ["Stop moved to break-even or better", "36%", "30%", "21%", "7%"],
              ["Part of the trade closed early", "14%", "11%", "6%", "5%"],
              ["Typical time in a trade", "8 min", "8 min", "11 min", "12 min"],
              ["Typical DAX stop, share of price", "0.18%", "0.16%", "0.25%", "0.24%"],
            ],
          }}
        />
        <Bullets
          items={[
            <><strong>Knock him down and he turns round.</strong> When he traded the same market again within ten minutes of a loss, 69% of the time it was the other way.</>,
            <><strong>He doesn&apos;t sulk.</strong> After two losing first entries he carried on 91% of the time. He posts more entries on losing days than on winning ones.</>,
            <><strong>He takes the loss.</strong> Of 110 losing live trades I matched to the broker page, 4 lost more than the posted stop. <em>Best Loser Wins</em> is not just a book title.</>,
            <><strong>He nibbles.</strong> 59% of posted trades won on the broker page. The average winner was 0.52R and the average loser 0.60R.</>,
          ]}
        />
      </Section>

      <Section id="rules" title="Does he follow his own rules?">
        <P>Tom&apos;s teaching has a few clear commandments. I held them up against what he did.</P>
        <Figure title="His busiest minutes follow the bars he teaches" sub="His first entries in the FTSE and DAX from July 2023 on (1,056), by five-minute slot, London time. In blue, just after one of his named bars closes: the first 5-minute bar (109), the fourth 5-minute bar (104) and the second 15-minute bar (119).">
          <CategoryBars labels={morning.map((_, i) => slot(i))} values={morning} highlight={[1, 4, 6]} every={6} counts />
        </Figure>
        <Steps
          items={[
            { title: "Trade the named opening bars: partly", text: "31% of his morning first entries come within five minutes after one of those bars closes. The rest is Tom being Tom." },
            { title: "Add to winners: yes", text: "In the posts, 90% of adds were ahead of the last entry." },
            { title: "Never add to losers: on camera, mostly", text: "Live, 13 of 143 adds were behind the last entry. Off camera, 46 of 90 were." },
            { title: "Hold winners longer than losers: no", text: "Live, winners were held about 7 minutes and losers about 9. Off camera it was about 5 and 14. Even the man who wrote the book finds this one hard, which might be the most useful line on this page." },
            { title: "Move the stop to break-even: less and less", text: "36% of trades in 2023, 7% in 2026." },
          ]}
        />
      </Section>

      <Section id="robot" title="If you had to turn Tom into a robot">
        <P>This is the closest I can get to his method as rules a computer could follow. I haven&apos;t tested this version.</P>
        <Steps
          items={[
            { title: "Show up at the open", text: "FTSE and DAX from 08:00 to 09:30 London, Dow and Nasdaq from 14:30 to 16:00." },
            { title: "Wait for a signal bar", text: "The first 5-minute bar on the FTSE. The fourth 5-minute or second 15-minute bar on the DAX. The second 15-minute bar on the US indices." },
            { title: "Trade the break", text: "Buy above the bar or sell below it. Risk 0.25% of price, or 0.33% on the Nasdaq." },
            { title: "Press a winner", text: "When it is ahead by about a quarter of the stop, add once at the same size, with its own stop." },
            { title: "Turn round once", text: "If stopped out, go the other way once within ten minutes." },
            { title: "Get out", text: "At the stop, or by hand. The typical trade lasts about ten minutes." },
          ]}
        />
        <P>
          The robot is missing the important parts. His posts rarely say why he picked a side, which days he skips, how many adds are too many,
          or what made him close. <strong>&quot;By hand&quot; may be the whole method.</strong>
        </P>
      </Section>

      <Section id="limits" title="What this can and can't tell you">
        <Chips items={[{ label: "Entries alone: no edge found" }, { label: "Tom's judgement: not tested" }]} />
        <Bullets
          items={[
            <><strong>This is not &quot;Tom can&apos;t trade&quot;.</strong> I tested his entries with my exits. His exits, his adds and the trades he never posted are where his skill could sit, and I can&apos;t replay those.</>,
            <><strong>It is a warning about copying.</strong> Taking the entries from the channel and nothing else did not reliably pay in the years I tested: a small loss out after an hour, a small gain held to the close, and neither one I can tell apart from luck. Tom says so himself, in post after post: his channels are &quot;not a signal service&quot;. The numbers agree with him.</>,
            <><strong>A small edge could hide.</strong> Anything up to about 0.09R a trade after an hour, or 0.17R at the close, still fits the results.</>,
            <><strong>Posts are not a full record.</strong> Between July 2022 and December 2026, 3,113 message numbers are missing, and I can&apos;t tell a deleted post from a photo album. Nearly every trade post was edited, mostly because he sends the alert first and fills in the price. Where I could match those prices in 2025, 98% were within a point of his real fill.</>,
            <><strong>Other traders post there too.</strong> I left their trades out.</>,
          ]}
        />
        <P>
          If Tom reads this and spots a mistake, I&apos;d like to fix it, and I have the full trade list and will gladly share it with Tom to check. I&apos;d happily run the same test on his full broker history too. Until
          then, here is what I take from it: watch him for the discipline, not for the signal.
        </P>
      </Section>

      <Section id="thanks" title="Thank you, Tom">
        <P>
          Plenty of trading teachers show you the winners afterwards. Tom trades on camera with his broker page open, posts entries as they happen, and leaves
          videos up with titles like &quot;BIGGEST LOSS OF YEAR&quot;. This page exists only because he shares so much. If every trader were
          this open, the whole subject would be in better shape.
        </P>
        <P>If you want the man himself rather than my spreadsheet of him, go here:</P>
        <Bullets
          items={[
            <><strong><A href="https://tradertom.com">tradertom.com</A></strong>, his site, with his resources and links to all his channels.</>,
            <><strong><A href="https://www.youtube.com/@TraderTom">Trader Tom on YouTube</A></strong>, where he trades live.</>,
            <><strong><A href="https://t.me/+SdKNcsUuTLufczE5">TraderTom Live Day Trading on Telegram</A></strong>, the free channel behind this report. Use the links on his own site, because <A href="https://tradertom.com/resource/scam-warning/">he warns about impostors</A>.</>,
            <><strong><A href="https://harriman.house/books/best-loser-wins/">Best Loser Wins</A></strong>, his book. It is about how a trader thinks, which happens to be the part I can&apos;t test.</>,
          ]}
        />
        <P>
          Next: <A href="/research/hougaard-school-run-tested">part one, his written rules</A>, or <A href="/lab">how my lab works</A>.
        </P>
        <p className="mt-2 border-t border-q-line pt-5 text-[13px] leading-[1.6] text-q-muted">
          Hypothesis 187 in my lab. Sources: Tom Hougaard&apos;s public Telegram channel and YouTube streams, read in December 2026; tick prices
          from HistData and Dukascopy. The names Trader Tom and Best Loser Wins belong to their owners. Research record only: not financial
          advice and not an offer of any product or service. Trading CFDs carries a high risk of losing money.
        </p>
      </Section>
    </>
  );
}
