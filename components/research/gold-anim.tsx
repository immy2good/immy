"use client";

import { useState } from "react";
import { C, Replay, el, sgn, tx, useAnim } from "@/components/research/banana-anim";

// Animated charts for the gold backtest report: the two running totals, and one real example of each fault.
export type GapTrade = {
  side: string; gap0: number; born: number; far: number; near: number; lvl: number; sl: number;
  te: number; entry: number; tx: number; exit: number; tp: number; r: number;
};
export type Impossible = GapTrade & { dead: number; prev: GapTrade; real: GapTrade; net: number; bars: number[][] };
export type Skipped = { newer: GapTrade; older: GapTrade; bars: number[][] };

const HALO = { stroke: C.card, "stroke-width": 4, "paint-order": "stroke" };
const clock = (t: number) => new Date(t * 1000).toISOString().slice(11, 16);

export function BeforeAfter({ dt, a, b }: { dt: string[]; a: number[]; b: number[] }) {
  const ts = dt.map((s) => Date.parse(s + "T00:00:00Z"));
  const [ref, play] = useAnim((svg, k) => {
    svg.innerHTML = "";
    const W = svg.clientWidth || 720, H = W < 480 ? 280 : 340, L = 34, R = 52, T = 22, B = 26;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.setAttribute("height", String(H));
    const x0 = ts[0], x1 = ts[ts.length - 1], ymax = 66, ymin = -8;
    const X = (t: number) => L + ((t - x0) / (x1 - x0)) * (W - L - R);
    const Y = (v: number) => T + ((ymax - v) / (ymax - ymin)) * (H - T - B);
    for (let v = 0; v <= 60; v += 20) {
      el("line", { x1: L, x2: W - R, y1: Y(v), y2: Y(v), stroke: v ? C.grid : C.bar }, svg);
      tx(svg, L - 7, Y(v) + 4, String(v), { "text-anchor": "end" });
    }
    for (let y = 2016; y <= 2022; y++) tx(svg, X(Date.UTC(y, 6, 1)), H - 6, W < 480 ? "’" + String(y).slice(2) : String(y), { "text-anchor": "middle" });
    const n = Math.max(1, Math.round(k * ts.length)), i = n - 1;
    const path = (s: number[]) => s.slice(0, n).map((v, j) => (j ? "L" : "M") + X(ts[j]).toFixed(1) + " " + Y(v).toFixed(1)).join("");
    for (const [s, col] of [[a, C.s2], [b, C.s1]] as const) {
      el("path", { d: path(s), fill: "none", stroke: col, "stroke-width": 2.2, "stroke-linejoin": "round" }, svg);
      el("circle", { cx: X(ts[i]), cy: Y(s[i]), r: 4, fill: col }, svg);
      tx(svg, X(ts[i]) + 8, Y(s[i]) + 4, sgn(s[i]), { fill: col, "font-size": 13, ...HALO });
    }
    tx(svg, L + 4, 12, dt[i]);
  }, 5000, [], true);
  return (
    <div className="flex flex-col gap-3">
      <svg ref={ref} width="100%" role="img" aria-label="Running totals from 2016 to mid-2023: the first run climbs to +61.5 normal days, the corrected run ends at +1.3" className="block" />
      <div><Replay onClick={play} /></div>
    </div>
  );
}

// Candles up to the moment k, on a price scale that also holds the levels in `keep`.
function candles(svg: SVGSVGElement, bars: number[][], k: number, keep: number[], title: string) {
  svg.innerHTML = "";
  const W = svg.clientWidth || 720, H = W < 480 ? 330 : 390, L = 50, R = 12, T = 24, B = 26, n = bars.length;
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.setAttribute("height", String(H));
  let lo = Math.min(...bars.map((b) => b[3]), ...keep), hi = Math.max(...bars.map((b) => b[2]), ...keep);
  const pad = (hi - lo) * 0.07; lo -= pad; hi += pad;
  const cw = (W - L - R) / n, Y = (v: number) => T + ((hi - v) / (hi - lo)) * (H - T - B);
  const X = (t: number) => Math.min(L + cw * ((t - bars[0][0]) / 300), W - R);
  const st = hi - lo > 9 ? 4 : 2;
  for (let v = Math.ceil(lo / st) * st; v <= hi; v += st) {
    el("line", { x1: L, x2: W - R, y1: Y(v), y2: Y(v), stroke: C.grid }, svg);
    tx(svg, L - 6, Y(v) + 4, String(v), { "text-anchor": "end" });
  }
  for (let i = 0; i < n; i += W < 480 ? 12 : 6) tx(svg, L + cw * (i + 0.5), H - 6, clock(bars[i][0]), { "text-anchor": "middle" });
  const shown = Math.max(1, Math.round(k * n)), now = bars[shown - 1][0] + 300;
  const under = el("g", {}, svg) as SVGGElement;
  for (let i = 0; i < shown; i++) {
    const [, o, h, l, c] = bars[i], up = c >= o, col = up ? C.candleUp : C.candleDn, x = L + cw * (i + 0.5);
    el("line", { x1: x, x2: x, y1: Y(h), y2: Y(l), stroke: col }, svg);
    el("rect", { x: x - cw * 0.33, y: Y(Math.max(o, c)), width: Math.max(1, cw * 0.66), height: Math.max(1, Math.abs(Y(o) - Y(c))), fill: up ? col : C.card, stroke: col }, svg);
  }
  tx(svg, L + 4, 12, W < 330 ? title.replace("5-minute gold, times ", "") : title, { fill: C.fg });
  const line = (a: number, b: number, v: number, stroke: string, dash = "") => {
    if (b > a) el("line", { x1: X(a), x2: X(b), y1: Y(v), y2: Y(v), stroke, "stroke-width": 2, ...(dash && { "stroke-dasharray": dash }) }, svg);
  };
  // The hole in price: from the first of the three candles that made it until `end`.
  const gap = (g: GapTrade, end: number, rgb: string) => {
    if (now >= g.born) el("rect", { x: X(g.gap0), y: Y(Math.max(g.far, g.near)), width: Math.max(1, X(Math.min(now, end)) - X(g.gap0)), height: Math.abs(Y(g.far) - Y(g.near)), fill: `rgba(${rgb},.22)` }, under);
  };
  return { X, Y, W, now, line, gap };
}

function Toggle({ names, on, pick, label }: { names: string[]; on: number; pick: (i: number) => void; label: string }) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
      {names.map((n, i) => (
        <button key={n} type="button" aria-pressed={i === on} onClick={() => pick(i)}
          className={`min-h-[40px] rounded-lg border px-4 text-[14px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-q-blue ${i === on ? "border-q-blue bg-q-blue text-white" : "border-q-edge2 bg-q-inset text-q-fg hover:border-q-blue"}`}>
          {n}
        </button>
      ))}
    </div>
  );
}

function Caption({ play, text }: { play: () => void; text: string }) {
  return (
    <div className="flex flex-wrap items-start gap-3">
      <Replay onClick={play} />
      <span className="min-h-[10.5em] min-w-[220px] flex-1 text-[14px] leading-[1.5] text-q-body2 sm:min-h-[4.5em]">{text}</span>
    </div>
  );
}

export function ImpossibleFill({ e }: { e: Impossible }) {
  const [mode, setMode] = useState(0);
  const [cap, setCap] = useState("");
  const [ref, play] = useAnim((svg, k) => {
    const { X, Y, W, now, line, gap } = candles(svg, e.bars, k, [e.sl], "4 Aug 2021, 5-minute gold, times UTC");
    const r = e.real, narrow = W < 560;
    gap(e, mode ? r.te + 300 : e.tx, "77,141,255");
    let msg = "Gold jumps and leaves a gap. The plan: buy if price dips back to its middle.";
    if (now >= e.born) msg = `The gap runs from $${e.far.toFixed(2)} to $${e.near.toFixed(2)}. Buy at $${e.lvl.toFixed(2)}, stop at $${e.sl.toFixed(2)}.`;
    if (now > e.born) line(e.born, Math.min(now, mode ? r.tx : e.tx), e.sl, C.dn, "6 4");
    if (mode) {
      if (now > r.te) line(r.te, Math.min(now, r.tx), r.entry, C.s1);
      if (now >= r.tx) {
        el("circle", { cx: X(r.tx - 150), cy: Y(r.exit), r: 7, fill: "none", stroke: C.dn, "stroke-width": 2.5 }, svg);
        tx(svg, X(r.tx) + 8, Y(r.exit) + 4, narrow ? "−1R" : `stopped ${r.exit.toFixed(2)}, −1R`, { fill: C.dn, "font-size": 12, ...HALO });
        msg = `Price falls into the gap and the order fills at $${r.entry.toFixed(2)}. Gold keeps falling and the stop is hit at $${r.exit.toFixed(2)}: a normal full loss of $${(r.entry - r.exit).toFixed(2)}, before costs and slippage.`;
      }
    } else {
      if (now > e.dead) msg = "Gold falls straight through the gap and its stop. A real order would have filled and lost here. The code is still working through older gaps and does not see it.";
    }
    if (now > e.te && !mode) {
      const xe = X(e.te + 150), W2 = W - (narrow ? 74 : 132);
      el("circle", { cx: xe, cy: Y(e.entry), r: 6, fill: C.s1 }, svg);
      tx(svg, X(e.te - 1500), Y(e.entry) + 4, `bought ${e.entry.toFixed(2)}`, { fill: C.s1, "font-size": 12, "text-anchor": "end", ...HALO });
      el("line", { x1: xe, x2: xe, y1: Y(e.entry) - 8, y2: Y(e.exit) + 8, stroke: C.up, "stroke-width": 1.5, "stroke-dasharray": "3 4" }, svg);
      el("circle", { cx: xe, cy: Y(e.exit), r: 7, fill: "none", stroke: C.up, "stroke-width": 2.5 }, svg);
      tx(svg, Math.min(xe + 12, W2), Y(e.exit) + (xe + 12 > W2 ? 24 : 4), narrow ? "“stopped”" : `“stopped” ${e.exit.toFixed(2)}`, { fill: C.up, "font-size": 12, ...HALO });
      msg = `The code has followed three older gaps to trades that end at ${clock(e.te)}. Only now does it turn to this one. It “buys” at $${e.entry.toFixed(2)}, already below the stop. It then “stops out” at $${e.exit.toFixed(2)}: a $${(e.exit - e.entry).toFixed(2)} gain in five minutes. Gold never got above $${Math.max(...e.bars.filter((b) => b[0] === e.te).map((b) => b[2])).toFixed(2)} in that bar.`;
    }
    setCap(msg);
  }, 6000, [mode]);
  return (
    <div className="flex flex-col gap-3">
      <Toggle label="Choose a version" names={["What the backtest booked", "What a real order would do"]} on={mode} pick={setMode} />
      <svg ref={ref} width="100%" role="img" aria-label="Five-minute gold candles: price falls through the gap and the stop, then the backtest buys below the stop and books an exit at the stop's higher price; a real order would have filled in the gap and lost" className="block" />
      <Caption play={play} text={cap} />
    </div>
  );
}

export function SkippedTrade({ e }: { e: Skipped }) {
  const [mode, setMode] = useState(0);
  const [cap, setCap] = useState("");
  const { newer: n, older: o } = e;
  const [ref, play] = useAnim((svg, k) => {
    const { X, Y, W, now, line, gap } = candles(svg, e.bars, k, [n.sl, o.sl], "23 Jun 2016, 5-minute gold, times UTC");
    gap(o, o.te + 300, "242,184,75");
    gap(n, n.te + 300, "77,141,255");
    const label = (g: GapTrade, s: string, fill: string) => now >= g.born && tx(svg, X(g.gap0) + 5, Y((g.far + g.near) / 2) + 4, s, { fill, "font-size": 12, ...HALO });
    label(o, "gap A", C.s2);
    label(n, "gap B", C.s1);
    const trade = (g: GapTrade, col: string) => {
      if (now <= g.te) return;
      const end = Math.min(now, g.tx);
      line(g.te, end, g.entry, col);
      line(g.te, end, g.sl, C.dn, "6 4");
      if (now >= g.tx) {
        const c = g.r > 0 ? C.up : C.dn;
        el("circle", { cx: X(g.tx), cy: Y(g.exit), r: 7, fill: "none", stroke: c, "stroke-width": 2.5 }, svg);
        const right = g.r > 0 && X(g.tx) + 58 < W;
        tx(svg, X(g.tx) + (right ? 10 : g.r > 0 ? 14 : -12), Y(g.exit) + (right ? 16 : g.r > 0 ? 30 : -10), sgn(g.r, g.r % 1 ? 1 : 0) + "R", { fill: c, "font-size": 14, "text-anchor": right ? "start" : g.r > 0 ? "middle" : "end", ...HALO });
      }
    };
    let msg = "Gold falls fast and leaves two gaps, A above B. The plan: sell if price climbs back to the middle of either.";
    if (mode) trade(n, C.s1);
    trade(o, C.s2);
    if (now > n.te) msg = mode
      ? "Price reaches B first, so B is sold first."
      : "Price reaches B first. The code skips it, because it already knows that A will fill later. Nobody trading that morning could know that.";
    if (now >= n.tx && mode) msg = "B is stopped out: a full loss, −1R.";
    if (now > o.te) msg = mode ? "Then price reaches A, and A is sold." : "25 minutes later price reaches A, and the code sells there.";
    if (now >= o.tx) msg = mode ? "A reaches its target. The honest total for the two trades is +0.5R." : "A reaches its target. The backtest shows one trade, +1.5R, and no sign of the loss it skipped.";
    setCap(msg);
  }, 7000, [mode]);
  return (
    <div className="flex flex-col gap-3">
      <Toggle label="Choose a version" names={["With the look-ahead", "In the order it happened"]} on={mode} pick={setMode} />
      <svg ref={ref} width="100%" role="img" aria-label="Five-minute gold candles with two gaps: price reaches the lower gap first and that trade loses, then the higher gap and that trade wins" className="block" />
      <Caption play={play} text={cap} />
    </div>
  );
}
