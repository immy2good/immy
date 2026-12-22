"use client";

import { useEffect, useRef, useState } from "react";

// Animated charts for the Banana DAX report, and the drawing helpers other reports share. Each draws straight into its SVG at the box's width,
// shows the finished picture first, and replays when it scrolls into view or its button is pressed.
export const C = {
  s1: "#4d8dff",
  s2: "#f2b84b",
  up: "#5fd38d",
  dn: "#f07178",
  fg: "#f2f2f0",
  muted: "#8a8f98",
  grid: "#1c1f24",
  card: "#0c0e11",
  candleUp: "#8a8f98",
  candleDn: "#4b5059",
  bar: "#3a4049",
};
const NS = "http://www.w3.org/2000/svg";
type Attrs = Record<string, string | number>;

export function el(tag: string, a: Attrs, parent: SVGElement) {
  const e = document.createElementNS(NS, tag);
  for (const k in a) e.setAttribute(k, String(a[k]));
  parent.appendChild(e);
  return e;
}
export function tx(parent: SVGElement, x: number, y: number, s: string, a: Attrs = {}) {
  const e = el("text", { x, y, fill: C.muted, "font-size": 11, "font-family": "var(--font-mono), monospace", ...a }, parent);
  e.textContent = s;
  return e;
}
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const sgn = (v: number, d = 1) => (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(d);

// Runs draw(k) for k from 0 to 1 over ms; draws the end state at once when motion is reduced.
export function useAnim(draw: (svg: SVGSVGElement, k: number) => void, ms: number, deps: unknown[] = [], autoplay = false) {
  const ref = useRef<SVGSVGElement>(null);
  const raf = useRef(0);
  const drawRef = useRef(draw);
  drawRef.current = draw;
  const play = () => {
    const svg = ref.current;
    if (!svg) return;
    cancelAnimationFrame(raf.current);
    if (reduced()) return drawRef.current(svg, 1);
    let start: number | null = null;
    const step = (t: number) => {
      start ??= t;
      const k = Math.min(1, (t - start) / ms);
      drawRef.current(svg, k);
      if (k < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };
  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    drawRef.current(svg, 1);
    const ro = new ResizeObserver(() => drawRef.current(svg, 1));
    ro.observe(svg);
    let io: IntersectionObserver | undefined;
    if (autoplay) play();
    else {
      io = new IntersectionObserver((es) => {
        if (es[0].isIntersecting) {
          io?.disconnect();
          play();
        }
      }, { threshold: 0.35 });
      io.observe(svg);
    }
    return () => {
      ro.disconnect();
      io?.disconnect();
      cancelAnimationFrame(raf.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return [ref, play] as const;
}

export function Replay({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="min-h-[40px] rounded-lg border border-q-edge2 bg-q-inset px-4 text-[14px] text-q-fg hover:border-q-blue focus-visible:outline focus-visible:outline-2 focus-visible:outline-q-blue">
      Replay
    </button>
  );
}

export type EquityData = { eq: number[]; tw: number[]; dt: string[] };

export function EquityRace({ D }: { D: EquityData }) {
  const ts = D.dt.map((s) => Date.parse(s + "T00:00:00Z"));
  const [ref, play] = useAnim((svg, k) => {
    svg.innerHTML = "";
    const W = svg.clientWidth || 720, H = W < 480 ? 280 : 340, L = 44, R = 62, T = 22, B = 26;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.setAttribute("height", String(H));
    const x0 = ts[0], x1 = ts[ts.length - 1], ymax = 160, ymin = -10;
    const X = (t: number) => L + ((t - x0) / (x1 - x0)) * (W - L - R);
    const Y = (v: number) => T + ((ymax - v) / (ymax - ymin)) * (H - T - B);
    for (let v = 0; v <= 150; v += 50) {
      el("line", { x1: L, x2: W - R, y1: Y(v), y2: Y(v), stroke: C.grid }, svg);
      tx(svg, L - 7, Y(v) + 4, v + "R", { "text-anchor": "end" });
    }
    for (let y = 2011; y <= 2015; y++) tx(svg, X(Date.UTC(y, 6, 1)), H - 6, String(y), { "text-anchor": "middle" });
    const n = Math.max(1, Math.round(k * ts.length));
    const path = (a: number[]) => a.slice(0, n).map((v, i) => (i ? "L" : "M") + X(ts[i]).toFixed(1) + " " + Y(v).toFixed(1)).join("");
    el("path", { d: path(D.tw), fill: "none", stroke: C.s2, "stroke-width": 1.8 }, svg);
    el("path", { d: path(D.eq) + `L${X(ts[n - 1])} ${Y(0)}L${X(ts[0])} ${Y(0)}Z`, fill: "rgba(77,141,255,.12)" }, svg);
    el("path", { d: path(D.eq), fill: "none", stroke: C.s1, "stroke-width": 2.2, "stroke-linejoin": "round" }, svg);
    const i = n - 1;
    el("circle", { cx: X(ts[i]), cy: Y(D.eq[i]), r: 4, fill: C.s1 }, svg);
    tx(svg, Math.min(X(ts[i]) + 8, W - R + 4), Y(D.eq[i]) - 8, sgn(D.eq[i]) + "R", { fill: C.fg, "font-size": 13 });
    tx(svg, Math.min(X(ts[i]) + 8, W - R + 4), Y(D.tw[i]) + 15, sgn(D.tw[i]) + "R", { fill: C.s2 });
    tx(svg, L + 4, 12, `${D.dt[i]} · trade ${(i + 1).toLocaleString("en-GB")}`);
  }, 5000, [], true);
  return (
    <div className="flex flex-col gap-3">
      <svg ref={ref} width="100%" role="img" aria-label="Running total of 1,029 trades from 2011 to 2015 rising to 145R after costs, against about 16R for random entries" className="block" />
      <div><Replay onClick={play} /></div>
    </div>
  );
}

export type Trade = {
  side: string; day: string; entry_t: string; exit_t: string; bars: number[][];
  te: number; tx: number; tbe: number | null; entry: number; sl: number; tp: number; exit: number; r: number; why: string;
};

const names = ["10R target", "Day-end winner", "Break-even scratch", "Full loss"];

export function TradeReplay({ trades }: { trades: Trade[] }) {
  const [cur, setCur] = useState(0);
  const [cap, setCap] = useState("");
  const [ref, play] = useAnim((svg, k) => {
    const e = trades[cur];
    svg.innerHTML = "";
    const W = svg.clientWidth || 720, H = W < 480 ? 320 : 380, L = 52, R = 10, T = 22, B = 26;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.setAttribute("height", String(H));
    const bs = e.bars, n = bs.length;
    let lo = Math.min(...bs.map((b) => b[3]), e.sl), hi = Math.max(...bs.map((b) => b[2]));
    if (e.why === "target") { if (e.side === "buy") hi = Math.max(hi, e.tp); else lo = Math.min(lo, e.tp); }
    const pad = (hi - lo) * 0.06; lo -= pad; hi += pad;
    const cw = (W - L - R) / n, X = (i: number) => L + cw * (i + 0.5), Y = (v: number) => T + ((hi - v) / (hi - lo)) * (H - T - B);
    const t0 = bs[0][0], xi = (t: number) => (t - t0) / 300;
    const mag = Math.pow(10, Math.floor(Math.log10((hi - lo) / 4)));
    const st = [1, 2, 5, 10].map((m) => m * mag).find((s) => (hi - lo) / s <= 6) ?? 10 * mag;
    for (let v = Math.ceil(lo / st) * st; v <= hi; v += st) {
      el("line", { x1: L, x2: W - R, y1: Y(v), y2: Y(v), stroke: C.grid }, svg);
      tx(svg, L - 6, Y(v) + 4, String(Math.round(v)), { "text-anchor": "end" });
    }
    const ls = 12 * Math.max(1, Math.ceil((n * 50) / (W - L - R) / 12));
    for (let i = 0; i < n; i += ls) tx(svg, X(i), H - 6, new Date(bs[i][0] * 1000).toISOString().slice(11, 16), { "text-anchor": "middle" });
    const shown = Math.max(1, Math.round(k * n)), now = bs[shown - 1][0] + 300;
    for (let i = 0; i < shown; i++) {
      const [, o, h, l, c] = bs[i], up = c >= o, col = up ? C.candleUp : C.candleDn;
      el("line", { x1: X(i), x2: X(i), y1: Y(h), y2: Y(l), stroke: col }, svg);
      el("rect", { x: X(i) - cw * 0.33, y: Y(Math.max(o, c)), width: Math.max(1, cw * 0.66), height: Math.max(1, Math.abs(Y(o) - Y(c))), fill: up ? col : C.card, stroke: col }, svg);
    }
    const xe = X(xi(e.te)), xEnd = X(Math.min(xi(Math.min(now, e.tx)), n - 1));
    let msg = "Waiting for the signal bar to break.";
    if (now > e.te) {
      const beOn = e.tbe !== null && now > e.tbe, xb = e.tbe !== null ? X(xi(e.tbe)) : xEnd;
      el("line", { x1: xe, x2: xEnd, y1: Y(e.entry), y2: Y(e.entry), stroke: C.s1, "stroke-width": 2 }, svg);
      el("line", { x1: xe, x2: beOn ? xb : xEnd, y1: Y(e.sl), y2: Y(e.sl), stroke: C.dn, "stroke-width": 2, "stroke-dasharray": "6 4" }, svg);
      if (e.tp <= hi && e.tp >= lo) el("line", { x1: xe, x2: xEnd, y1: Y(e.tp), y2: Y(e.tp), stroke: C.up, "stroke-width": 1.5, "stroke-dasharray": "3 4" }, svg);
      if (beOn) {
        const off = e.side === "buy" ? 3 : -3;
        el("line", { x1: xb, x2: xb, y1: Y(e.sl), y2: Y(e.entry) + off, stroke: C.fg, "stroke-width": 1.4 }, svg);
        el("line", { x1: xb, x2: xEnd, y1: Y(e.entry) + off, y2: Y(e.entry) + off, stroke: C.fg, "stroke-width": 2 }, svg);
      }
      tx(svg, xe + 4, Y(e.entry) + (e.side === "buy" ? -8 : 16), (e.side === "buy" ? "Buy " : "Sell ") + e.entry.toFixed(1), { fill: C.s1, stroke: C.card, "stroke-width": 4, "paint-order": "stroke" });
      msg = `${e.side === "buy" ? "Long" : "Short"} from ${e.entry.toFixed(1)} at ${e.entry_t} UTC, stop ${e.sl.toFixed(1)}: 1R is ${Math.abs(e.entry - e.sl).toFixed(1)} points.`;
      if (beOn) msg = "+1R reached: the stop moves to the entry price, so a return to entry now costs about nothing.";
      if (now > e.tx) {
        const r = e.r, col = r > 0 ? C.up : r < 0 ? C.dn : C.fg, xx = X(xi(e.tx));
        el("circle", { cx: xx, cy: Y(e.exit), r: 7, fill: "none", stroke: col, "stroke-width": 2.5 }, svg);
        tx(svg, Math.min(xx + 10, W - 64), Y(e.exit) + (e.side === "sell" ? 18 : -10), sgn(r, 2) + "R", { fill: col, "font-size": 14 });
        const why: Record<string, string> = {
          target: "The 10R target is hit.",
          "day end": "17:30 Frankfurt: closed at the day end.",
          stop: r === 0 ? "Price comes back to the moved stop: out at break-even, about 0R." : "The first stop is hit: a full loss.",
        };
        msg = `${why[e.why]} Exit ${e.exit.toFixed(1)} at ${e.exit_t} UTC, ${sgn(r, 2)}R.`;
      }
    }
    tx(svg, L + 4, 12, `${e.day}, 5-minute DAX, times UTC`, { fill: C.fg });
    setCap(msg);
  }, 5000, [cur]);
  const pick = (i: number) => {
    setCur(i);
  };
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Choose a trade">
        {trades.map((_, i) => (
          <button key={i} type="button" aria-pressed={i === cur} onClick={() => pick(i)}
            className={`min-h-[40px] rounded-lg border px-4 text-[14px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-q-blue ${i === cur ? "border-q-blue bg-q-blue text-white" : "border-q-edge2 bg-q-inset text-q-fg hover:border-q-blue"}`}>
            {names[i]}
          </button>
        ))}
      </div>
      <svg ref={ref} width="100%" role="img" aria-label="Five-minute DAX candles with the trade's entry, first stop, break-even move and exit" className="block" />
      <div className="flex flex-wrap items-center gap-3">
        <Replay onClick={play} />
        <span className="text-[14px] leading-[1.5] text-q-body2" aria-live="polite">{cap}</span>
      </div>
    </div>
  );
}

export type LuckHist = { lo: number; step: number; n: number[]; cells: number };

export function LuckTest({ H, best, p50, p95 }: { H: LuckHist; best: number; p50: number; p95: number }) {
  const [ref, play] = useAnim((svg, k) => {
    svg.innerHTML = "";
    const W = svg.clientWidth || 720, Hh = W < 480 ? 260 : 300, L = 40, R = 10, T = 26, B = 26;
    svg.setAttribute("viewBox", `0 0 ${W} ${Hh}`);
    svg.setAttribute("height", String(Hh));
    const xmin = -6, xmax = 6.5, X = (v: number) => L + ((v - xmin) / (xmax - xmin)) * (W - L - R);
    const lmax = Math.log10(Math.max(...H.n) + 1), Y = (c: number) => Hh - B - (Math.log10(c + 1) / lmax) * (Hh - T - B);
    [1, 100, 10000].forEach((c) => {
      el("line", { x1: L, x2: W - R, y1: Y(c), y2: Y(c), stroke: C.grid }, svg);
      tx(svg, L - 6, Y(c) + 4, c >= 1000 ? c / 1000 + "k" : String(c), { "text-anchor": "end" });
    });
    for (let v = -6; v <= 6; v += 2) tx(svg, X(v), Hh - 6, "t " + v, { "text-anchor": "middle" });
    const k1 = Math.min(1, k / 0.55), bw = X(H.step) - X(0);
    H.n.forEach((c, i) => {
      const v = H.lo + i * H.step;
      if (v < xmin || v >= xmax || !c) return;
      const h = (Hh - B - Y(c)) * k1;
      el("rect", { x: X(v), y: Hh - B - h, width: Math.max(1, bw - 0.6), height: h, fill: C.bar }, svg);
    });
    if (k > 0.6) {
      const a = Math.min(1, (k - 0.6) / 0.2);
      el("rect", { x: X(p50), y: T, width: X(p95) - X(p50), height: Hh - T - B, fill: `rgba(240,113,120,${0.16 * a})` }, svg);
      [p50, p95].forEach((v) => el("line", { x1: X(v), x2: X(v), y1: T, y2: Hh - B, stroke: C.dn, "stroke-dasharray": "4 4", opacity: a }, svg));
      tx(svg, X(p95) + 4, T + 10, "luck 95th", { fill: C.dn, opacity: a });
      tx(svg, X(p50) - 4, T + 10, "luck median", { fill: C.dn, opacity: a, "text-anchor": "end" });
    }
    if (k > 0.8) {
      const a = Math.min(1, (k - 0.8) / 0.15), xb = X(1.5 + (best - 1.5) * a);
      el("line", { x1: xb, x2: xb, y1: T + 18, y2: Hh - B, stroke: C.s1, "stroke-width": 3 }, svg);
      tx(svg, xb - 6, T + 34, "best " + best, { fill: C.s1, "font-size": 12, "text-anchor": "end", stroke: C.card, "stroke-width": 4, "paint-order": "stroke" });
    }
    tx(svg, L + 2, 12, `Settings per t-score, ${H.cells.toLocaleString("en-GB")} tested`);
  }, 5000);
  return (
    <div className="flex flex-col gap-3">
      <svg ref={ref} width="100%" role="img" aria-label={`Histogram of t-scores of ${H.cells} settings; the best, t ${best}, sits between the median and 95th percentile of the best scores found by luck`} className="block" />
      <div><Replay onClick={play} /></div>
    </div>
  );
}

// Horizontal bars that grow when they come into view.
export function GrowBars({ rows, max, wide }: { rows: { label: string; value: number; text: string; tone?: "s1" | "s2" | "up" | "dn" | "muted" }[]; max: number; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const box = ref.current;
    if (!box || reduced() || typeof IntersectionObserver === "undefined") return setOn(true);
    const io = new IntersectionObserver((es) => {
      if (es[0].isIntersecting) {
        io.disconnect();
        requestAnimationFrame(() => setOn(true));
      }
    }, { threshold: 0.3 });
    io.observe(box);
    return () => io.disconnect();
  }, []);
  const col = { s1: C.s1, s2: C.s2, up: C.up, dn: C.dn, muted: "#5b616b" };
  return (
    <div ref={ref} className="flex flex-col gap-2.5">
      {rows.map((r) => (
        <div key={r.label} className={`grid items-center gap-3 text-[14px] ${wide ? "grid-cols-[8.5em_minmax(0,1fr)_5em]" : "grid-cols-[4.5em_minmax(0,1fr)_6.5em]"}`}>
          <span className="text-q-body2">{r.label}</span>
          <div className="relative h-6 overflow-hidden rounded-md bg-q-inset">
            <div className="absolute inset-y-0 left-0 rounded-md transition-[width] duration-1000 ease-out motion-reduce:transition-none"
              style={{ width: on ? `${Math.max(0, (Math.abs(r.value) / max) * 100)}%` : "0%", background: col[r.tone ?? "s1"] }} />
          </div>
          <span className="text-right font-mono text-[13px] text-q-fg">{r.text}</span>
        </div>
      ))}
    </div>
  );
}
