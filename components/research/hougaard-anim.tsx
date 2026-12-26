"use client";

import { useState } from "react";
import { C, Replay, el, sgn, tx, useAnim } from "@/components/research/banana-anim";

// Animated charts for the Tom Hougaard report: the account, the race against random entries, the guessing game and three copied trades.
export type Race = { days: string[]; tom: number[]; sets: number[][] };
export type Account = { d: string[]; v: number[]; out: [string, number][] };
export type Copied = { day: string; market: string; side: string; posted: number; te: number; tx: number; entry: number; sl: number; exit: number; r: number; bars: number[][] };

const HALO = { stroke: C.card, "stroke-width": 4, "paint-order": "stroke" };
const ms = (s: string) => Date.parse(s + "T00:00:00Z");
const day = (s: string | number) => new Date(s).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const london = (t: number) => new Date(t * 1000).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/London" });

function frame(svg: SVGSVGElement, small: number, big: number) {
  svg.innerHTML = "";
  const W = svg.clientWidth || 720, H = W < 480 ? small : big;
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.setAttribute("height", String(H));
  return { W, H };
}
const line = (xs: number[], ys: number[]) => xs.map((x, i) => (i ? "L" : "M") + x.toFixed(1) + " " + ys[i].toFixed(1)).join("");

function Buttons({ names, on, pick, label }: { names: string[]; on: number; pick: (i: number) => void; label: string }) {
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

export function AccountClimb({ A }: { A: Account }) {
  const t = A.d.map(ms);
  const [ref, play] = useAnim((svg, k) => {
    const { W, H } = frame(svg, 270, 330), L = 44, R = 62, T = 26, B = 26, top = 42000;
    const X = (v: number) => L + ((v - t[0]) / (t[t.length - 1] - t[0])) * (W - L - R), Y = (v: number) => T + (1 - v / top) * (H - T - B);
    for (let v = 0; v <= 40000; v += 10000) {
      el("line", { x1: L, x2: W - R, y1: Y(v), y2: Y(v), stroke: v ? C.grid : C.bar }, svg);
      tx(svg, L - 6, Y(v) + 4, v ? `£${v / 1000}k` : "0", { "text-anchor": "end" });
    }
    ["Jan", "Feb", "Mar", "Apr", "May", "Jun"].forEach((m, i) => tx(svg, X(Math.max(t[0], Date.UTC(2025, i, 15))), H - 6, m, { "text-anchor": "middle" }));
    const n = Math.max(1, Math.round(k * t.length)), i = n - 1, xs = t.slice(0, n).map(X), ys = A.v.slice(0, n).map(Y);
    el("path", { d: line(xs, ys) + `L${xs[i]} ${Y(0)}L${xs[0]} ${Y(0)}Z`, fill: "rgba(77,141,255,.12)" }, svg);
    el("path", { d: line(xs, ys), fill: "none", stroke: C.s1, "stroke-width": 2.2, "stroke-linejoin": "round" }, svg);
    for (const [d] of A.out) if (ms(d) <= t[i]) {
      el("path", { d: `M${X(ms(d)) - 5} ${Y(0) - 14}h10l-5 8z`, fill: C.s2 }, svg);
    }
    el("circle", { cx: xs[i], cy: ys[i], r: 4, fill: C.s1 }, svg);
    tx(svg, Math.min(xs[i] + 8, W - R + 4), ys[i] + 4, "£" + A.v[i].toLocaleString("en-GB"), { fill: C.fg, "font-size": 13, ...HALO });
    tx(svg, L + 4, 14, day(t[i]));
  }, 5000);
  return (
    <div className="flex flex-col gap-3">
      <svg ref={ref} width="100%" role="img" aria-label="The account on his screen, rising from £9,861 on 6 January to £40,007 on 30 June 2025, with seven transfers out marked" className="block" />
      <div><Replay onClick={play} /></div>
    </div>
  );
}

export function RaceOf201({ D }: { D: Race }) {
  const t = D.days.map(ms);
  const [ref, play] = useAnim((svg, k) => {
    const { W, H } = frame(svg, 320, 420), L = 42, R = 58, T = 26, B = 26;
    const hi = Math.max(...D.sets.map((s) => Math.max(...s))) + 10, lo = Math.min(...D.sets.map((s) => Math.min(...s))) - 10;
    const a = ms("2021-01-01"), X = (v: number) => L + (Math.max(0, v - a) / (t[t.length - 1] - a)) * (W - L - R), Y = (v: number) => T + ((hi - v) / (hi - lo)) * (H - T - B);
    for (let v = -300; v <= hi; v += 100) {
      el("line", { x1: L, x2: W - R, y1: Y(v), y2: Y(v), stroke: v ? C.grid : C.bar }, svg);
      tx(svg, L - 6, Y(v) + 4, (v < 0 ? "−" : "") + Math.abs(v), { "text-anchor": "end" });
    }
    for (const y of [2021, 2022, 2023]) tx(svg, X(Date.UTC(y, y === 2023 ? 3 : 6, 1)), H - 6, String(y), { "text-anchor": "middle" });
    const n = Math.max(1, Math.round(k * t.length)), i = n - 1, xs = t.slice(0, n).map(X);
    for (const s of D.sets) el("path", { d: line(xs, s.slice(0, n).map(Y)), fill: "none", stroke: C.muted, "stroke-width": 0.8, opacity: 0.22 }, svg);
    const ys = D.tom.slice(0, n).map(Y);
    el("path", { d: line(xs, ys), fill: "none", stroke: C.card, "stroke-width": 6 }, svg);
    el("path", { d: line(xs, ys), fill: "none", stroke: C.s2, "stroke-width": 2.6, "stroke-linejoin": "round" }, svg);
    el("circle", { cx: xs[i], cy: ys[i], r: 4.5, fill: C.s2 }, svg);
    tx(svg, xs[i] + 8, ys[i] + 4, "Tom", { fill: C.s2, "font-size": 13, ...HALO });
    const place = 1 + D.sets.filter((s) => s[i] > D.tom[i]).length;
    tx(svg, L + 4, 14, `${day(t[i])} · Tom is ${ordinal(place)} of 201`, { fill: C.fg, "font-size": 12 });
  }, 9000);
  return (
    <div className="flex flex-col gap-3">
      <svg ref={ref} width="100%" role="img" aria-label="Running totals of Tom's copied entries and 200 sets of random entries: Tom's line stays inside the crowd and finishes 63rd of 201" className="block" />
      <div><Replay onClick={play} /></div>
    </div>
  );
}

const ordinal = (n: number) => n + (n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th");

// Tom's line among the first three random sets. The order on screen is fixed, so nothing depends on chance.
export function SpotTom({ D }: { D: Race }) {
  const lines = [D.sets[0], D.sets[1], D.tom, D.sets[2]], TOM = 2;
  const [guess, setGuess] = useState(-1);
  const all = lines.flat(), hi = Math.max(...all) + 6, lo = Math.min(...all) - 6;
  const w = 320, h = 130, X = (i: number) => (i / (D.days.length - 1)) * w, Y = (v: number) => ((hi - v) / (hi - lo)) * h;
  const done = guess >= 0;
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-2" role="group" aria-label="Which line is Tom?">
        {lines.map((s, i) => {
          const tom = done && i === TOM, end = s[s.length - 1];
          return (
            <button key={i} type="button" disabled={done} onClick={() => setGuess(i)} aria-label={`Trader ${"ABCD"[i]}, ends at ${sgn(end, 0)}R${done ? (tom ? ", this is Tom" : ", random entries") : ""}`}
              className={`flex flex-col gap-2 rounded-xl border bg-q-inset p-3 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-q-blue ${tom ? "border-q-amber" : done && i === guess ? "border-q-rose" : "border-q-edge2 enabled:hover:border-q-blue"}`}>
              <span className="flex justify-between font-mono text-[12px] text-q-muted">
                <span className={tom ? "text-q-amber" : ""}>{done ? (tom ? "This is Tom" : "Random entries") : `Trader ${"ABCD"[i]}`}</span>
                <span>{sgn(end, 0)}R</span>
              </span>
              <svg viewBox={`0 0 ${w} ${h}`} width="100%" aria-hidden>
                <line x1={0} x2={w} y1={Y(0)} y2={Y(0)} stroke={C.bar} />
                <path d={line(s.map((_, j) => X(j)), s.map(Y))} fill="none" stroke={tom ? C.s2 : done ? C.muted : C.s1} strokeWidth={2} />
              </svg>
            </button>
          );
        })}
      </div>
      <div className="flex min-h-[44px] flex-wrap items-center gap-3 text-[14.5px] leading-[1.5] text-q-body2">
        <span aria-live="polite" className="min-w-[220px] flex-1">
          {!done ? "Pick the one you think is the real trader." : guess === TOM ? "You found him. One in four people would by guessing, so I'd want to see you do it again." : "That one picked its moments at random. Tom is the amber line."}
        </span>
        {done && <button type="button" onClick={() => setGuess(-1)} className="min-h-[40px] rounded-lg border border-q-edge2 bg-q-inset px-4 text-[14px] text-q-fg hover:border-q-blue">Hide the answer</button>}
      </div>
    </div>
  );
}

const NAMES = ["Stopped in a hurry", "An hour of nothing", "The one you dream of"];

export function CopyTrade({ trades, names = NAMES }: { trades: Copied[]; names?: string[] }) {
  const [cur, setCur] = useState(0);
  const [cap, setCap] = useState("");
  const [ref, play] = useAnim((svg, k) => {
    const e = trades[cur], bs = e.bars, n = bs.length;
    const { W, H } = frame(svg, 320, 380), L = 52, R = 12, T = 24, B = 26;
    let lo = Math.min(...bs.map((b) => b[3]), e.sl), hi = Math.max(...bs.map((b) => b[2]), e.sl);
    const pad = (hi - lo) * 0.07; lo -= pad; hi += pad;
    const cw = (W - L - R) / n, Y = (v: number) => T + ((hi - v) / (hi - lo)) * (H - T - B), X = (s: number) => L + (cw * (s - bs[0][0])) / 60;
    const st = [5, 10, 20, 50, 100].find((s) => (hi - lo) / s <= 6) ?? 200;
    for (let v = Math.ceil(lo / st) * st; v <= hi; v += st) {
      el("line", { x1: L, x2: W - R, y1: Y(v), y2: Y(v), stroke: C.grid }, svg);
      tx(svg, L - 6, Y(v) + 4, String(v), { "text-anchor": "end" });
    }
    for (let i = 0; i < n; i += W < 480 ? 30 : 15) tx(svg, L + cw * i, H - 6, london(bs[i][0]), { "text-anchor": !i ? "start" : i > n - 5 ? "end" : "middle" });
    const shown = Math.max(1, Math.round(k * n)), now = bs[shown - 1][0] + 60;
    for (let i = 0; i < shown; i++) {
      const [s, o, h, l, c] = bs[i], up = c >= o, col = up ? C.candleUp : C.candleDn, x = X(s) + cw / 2;
      el("line", { x1: x, x2: x, y1: Y(h), y2: Y(l), stroke: col }, svg);
      el("rect", { x: x - cw * 0.33, y: Y(Math.max(o, c)), width: Math.max(1, cw * 0.66), height: Math.max(1, Math.abs(Y(o) - Y(c))), fill: up ? col : C.card, stroke: col }, svg);
    }
    tx(svg, L + 4, 13, `${day(e.day)}, 1-min ${e.market}, London time`, { fill: C.fg });
    let msg = "We are watching the channel.";
    if (now > e.te) {
      const end = Math.min(now, e.tx), risk = Math.abs(e.entry - e.sl);
      el("line", { x1: X(e.te), x2: X(end), y1: Y(e.entry), y2: Y(e.entry), stroke: C.s1, "stroke-width": 2 }, svg);
      el("line", { x1: X(e.te), x2: X(end), y1: Y(e.sl), y2: Y(e.sl), stroke: C.dn, "stroke-width": 2, "stroke-dasharray": "6 4" }, svg);
      el("circle", { cx: X(e.te), cy: Y(e.entry), r: 5, fill: C.s1 }, svg);
      tx(svg, X(e.te) - 8, Y(e.entry) + (e.side === "buy" ? -8 : 16), e.side === "buy" ? "Buy" : "Sell", { fill: C.s1, "font-size": 12, "text-anchor": "end", ...HALO });
      msg = `Tom posts a ${e.side}. We copy it at ${e.entry.toFixed(1)}, with his stop ${risk.toFixed(0)} points away. That distance is 1R.`;
      if (now > e.tx) {
        const col = e.r > 0.05 ? C.up : e.r < -0.05 ? C.dn : C.fg;
        el("circle", { cx: X(e.tx), cy: Y(e.exit), r: 7, fill: "none", stroke: col, "stroke-width": 2.5 }, svg);
        const right = X(e.tx) + 66 < W;
        tx(svg, X(e.tx) + (right ? 12 : -12), Y(e.exit) - 14, (Math.abs(e.r) < 0.005 ? "0.00" : sgn(e.r, 2)) + "R", { fill: col, "font-size": 14, "text-anchor": right ? "start" : "end", ...HALO });
        msg = e.r < -1.2 ? `Stopped at ${london(e.tx)}. The price ran past the stop before we were out, so the loss is ${sgn(e.r, 2)}R and not one.` : e.r <= -1 ? `Stopped at ${london(e.tx)}. Down one R, plus a sliver of slippage and spread.` : e.r > 1 ? `An hour later we close at ${e.exit.toFixed(1)}: ${sgn(e.r, 2)}R. A few trades like this pay for a lot of stops.` : `An hour later the price is back where it started. All that watching for nothing.`;
      }
    }
    setCap(msg);
  }, 6500, [cur]);
  return (
    <div className="flex flex-col gap-3">
      <Buttons label="Choose a trade" names={names} on={cur} pick={setCur} />
      <svg ref={ref} width="100%" role="img" aria-label="One-minute candles with the copied entry, his stop and the exit" className="block" />
      <div className="flex flex-wrap items-start gap-3">
        <Replay onClick={play} />
        <span className="min-h-[4.5em] min-w-[220px] flex-1 text-[14px] leading-[1.5] text-q-body2 sm:min-h-[3em]">{cap}</span>
      </div>
    </div>
  );
}
