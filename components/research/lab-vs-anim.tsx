"use client";

import { useEffect, useRef, useState } from "react";

// Animated pieces for the report that sets the lab beside MetaTrader and TradingView. Each draws
// straight into its SVG or canvas at the box's width, shows the finished picture first, and
// replays when it scrolls into view or a button is pressed.
const C = {
  s1: "#4d8dff",
  s2: "#f2b84b",
  up: "#5fd38d",
  dn: "#f07178",
  fg: "#f2f2f0",
  muted: "#8a8f98",
  grid: "#1c1f24",
  card: "#0c0e11",
  bar: "#3a4049",
  crowd: "#8a8f98",
  truth: "#5b616b",
};
const NS = "http://www.w3.org/2000/svg";
const MONO = "var(--font-mono), monospace";
type Attrs = Record<string, string | number>;

function el(tag: string, a: Attrs, parent: SVGElement) {
  const e = document.createElementNS(NS, tag);
  for (const k in a) e.setAttribute(k, String(a[k]));
  parent.appendChild(e);
  return e;
}
function tx(parent: SVGElement, x: number, y: number, s: string, a: Attrs = {}) {
  const e = el("text", { x, y, fill: C.muted, "font-size": 11, "font-family": MONO, ...a }, parent);
  e.textContent = s;
  return e;
}
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const ease = (k: number) => 1 - Math.pow(1 - k, 3);
const num = (n: number) => Math.round(n).toLocaleString("en-GB");
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

// A small seeded generator, so every reader sees the same pictures.
function rng(seed: number) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Runs draw(k) for k from 0 to 1 over ms and returns a function that stops it.
function run(ms: number, draw: (k: number) => void, done?: () => void) {
  if (reduced()) {
    draw(1);
    done?.();
    return () => {};
  }
  let start: number | null = null;
  let id = 0;
  const step = (t: number) => {
    start ??= t;
    const k = Math.min(1, (t - start) / ms);
    draw(k);
    if (k < 1) id = requestAnimationFrame(step);
    else done?.();
  };
  id = requestAnimationFrame(step);
  return () => cancelAnimationFrame(id);
}

function onceInView(node: Element, f: () => void, threshold = 0.35) {
  const io = new IntersectionObserver((es) => {
    if (es[0].isIntersecting) {
      io.disconnect();
      f();
    }
  }, { threshold });
  io.observe(node);
  return () => io.disconnect();
}

const btn = "min-h-[40px] rounded-lg border px-3.5 text-[13.5px] transition-colors";
const btnOff = "border-q-edge2 bg-q-chip text-q-body2 hover:border-q-blue";
const btnOn = "border-q-blue bg-q-blue text-white";

/* ------------------------------------------------------------------ best of N ---- */

// Many settings of a rule with no edge: the best one looks good on the tested trades and goes flat
// on the ones it never saw. Random numbers, not market data.
export function LuckSim() {
  const cv = useRef<HTMLCanvasElement>(null);
  const [n, setN] = useState(1000);
  const [seed, setSeed] = useState(7);
  const [cap, setCap] = useState<{ phase: number; tin: number; tout: number; rin: number; rout: number }>({ phase: -1, tin: 0, tout: 0, rin: 0, rout: 0 });
  const first = useRef(true);

  useEffect(() => {
    const canvas = cv.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const NI = 300, NO = 150, NT = NI + NO, SHOW = 140;
    const one = (r: () => number) => (r() + r() + r() + r() - 2) * 1.7320508;
    const path = (sd: number) => {
      const r = rng(sd), a = new Float32Array(NT + 1);
      let c = 0;
      for (let i = 1; i <= NT; i++) {
        c += one(r);
        a[i] = c;
      }
      return a;
    };
    const tOf = (a: Float32Array, i0: number, i1: number) => {
      let s = 0, q = 0;
      const m = i1 - i0;
      for (let i = i0 + 1; i <= i1; i++) {
        const d = a[i] - a[i - 1];
        s += d;
        q += d * d;
      }
      const mean = s / m;
      return mean / Math.sqrt((q / m - mean * mean) / m);
    };
    let best = -1e9, bi = 0;
    for (let j = 0; j < n; j++) {
      const r = rng(seed * 100003 + j);
      let s = 0, q = 0;
      for (let i = 0; i < NI; i++) {
        const d = one(r);
        s += d;
        q += d * d;
      }
      const mean = s / NI, t = mean / Math.sqrt((q / NI - mean * mean) / NI);
      if (t > best) {
        best = t;
        bi = j;
      }
    }
    const shown: Float32Array[] = [];
    for (let j = 0; j < Math.min(n, SHOW); j++) shown.push(path(seed * 100003 + j));
    const b = path(seed * 100003 + bi);
    const S = { tin: tOf(b, 0, NI), tout: tOf(b, NI, NT), rin: b[NI], rout: b[NT] - b[NI] };
    let phase = -1;

    const draw = (k: number) => {
      const dpr = Math.min(2, window.devicePixelRatio || 1), W = canvas.clientWidth, H = 360;
      if (!W) return;
      if (canvas.width !== Math.round(W * dpr)) {
        canvas.width = Math.round(W * dpr);
        canvas.height = H * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const L = 44, R = 12, T = 30, B = 28, ym = 78;
      const X = (i: number) => L + (i / NT) * (W - L - R), Y = (v: number) => T + ((ym - v) / (2 * ym)) * (H - T - B);
      const mono = getComputedStyle(canvas).fontFamily;
      ctx.font = `11px ${mono}`;
      ctx.textBaseline = "middle";
      ctx.lineWidth = 1;
      ctx.strokeStyle = C.grid;
      ctx.fillStyle = C.muted;
      ctx.textAlign = "right";
      for (const v of [-50, 0, 50]) {
        ctx.beginPath();
        ctx.moveTo(L, Y(v));
        ctx.lineTo(W - R, Y(v));
        ctx.stroke();
        ctx.fillText((v > 0 ? "+" : "") + v + "R", L - 8, Y(v));
      }
      const kA = Math.min(1, k / 0.45), kB = clamp01((k - 0.45) / 0.15), kC = clamp01((k - 0.62) / 0.38);
      ctx.fillStyle = `rgba(77,141,255,${kC > 0 ? 0.07 : 0.03})`;
      ctx.fillRect(X(NI), T, X(NT) - X(NI), H - T - B);
      ctx.strokeStyle = C.bar;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(X(NI), T);
      ctx.lineTo(X(NI), H - B);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.textAlign = "left";
      ctx.fillStyle = C.muted;
      ctx.fillText(W > 560 ? "Tested years: the optimiser sees these" : "Tested years", L + 6, T - 14);
      ctx.fillText(W > 560 ? "Unseen years" : "Unseen", X(NI) + 6, T - 14);
      ctx.textAlign = "center";
      ctx.fillText("trades", X(NT / 2), H - 9);

      const m = Math.max(1, Math.round(kA * NI));
      ctx.strokeStyle = `rgba(138,143,152,${shown.length > 60 ? 0.26 : 0.5})`;
      for (const a of shown) {
        ctx.beginPath();
        ctx.moveTo(X(0), Y(0));
        for (let i = 2; i <= m; i += 2) ctx.lineTo(X(i), Y(a[i]));
        ctx.stroke();
      }
      if (kB > 0) {
        ctx.strokeStyle = C.s1;
        ctx.lineWidth = 2.4;
        ctx.globalAlpha = kB;
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(X(0), Y(0));
        for (let i = 1; i <= NI; i++) ctx.lineTo(X(i), Y(b[i]));
        ctx.stroke();
        ctx.fillStyle = C.fg;
        ctx.textAlign = "right";
        ctx.font = `12px ${mono}`;
        ctx.fillText(`best of ${num(n)}: t ${S.tin.toFixed(2)}`, X(NI) - 8, Math.max(T + 12, Y(b[NI]) - 14));
        ctx.globalAlpha = 1;
      }
      if (kC > 0) {
        const e = NI + Math.max(1, Math.round(kC * NO));
        ctx.strokeStyle = C.s1;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(X(NI), Y(b[NI]));
        for (let i = NI + 1; i <= e; i++) ctx.lineTo(X(i), Y(b[i]));
        ctx.stroke();
        ctx.fillStyle = C.s1;
        ctx.beginPath();
        ctx.arc(X(e), Y(b[e]), 4, 0, 7);
        ctx.fill();
        ctx.strokeStyle = "rgba(77,141,255,.45)";
        ctx.setLineDash([3, 5]);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(X(NI), Y(b[NI]));
        ctx.lineTo(X(e), Y(b[NI] + (S.rin / NI) * (e - NI)));
        ctx.stroke();
        ctx.setLineDash([]);
      }
      const p = k < 0.45 ? 0 : k < 0.62 ? 1 : 2;
      if (p !== phase) {
        phase = p;
        setCap({ phase: p, ...S });
      }
    };

    draw(1);
    const ro = new ResizeObserver(() => draw(1));
    ro.observe(canvas);
    let stop = () => {};
    let unview = () => {};
    const play = () => {
      phase = -1;
      stop = run(7000, draw);
    };
    if (first.current) {
      first.current = false;
      unview = onceInView(canvas, play, 0.3);
    } else play();
    return () => {
      ro.disconnect();
      stop();
      unview();
    };
  }, [n, seed]);

  const r = (v: number) => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(0) + "R";
  const t = (v: number) => (v < 0 ? "−" : "") + Math.abs(v).toFixed(2);
  return (
    <div className="flex flex-col gap-3">
      <canvas ref={cv} height={360} className="block h-[360px] w-full font-mono" role="img"
        aria-label="Simulation: many settings of a rule with no edge. The best one looks profitable on the tested years and goes flat on unseen years." />
      <div className="flex flex-wrap items-center gap-2">
        <span id="luck-sim-n" className="mr-1 text-[13.5px] text-q-muted">Settings tried:</span>
        <span role="group" aria-labelledby="luck-sim-n" className="flex flex-wrap gap-2">
          {[10, 100, 1000, 10000].map((v) => (
            <button key={v} type="button" aria-pressed={v === n} className={`${btn} ${v === n ? btnOn : btnOff}`}
              onClick={() => {
                setN(v);
                setSeed((s) => s + 1);
              }}>
              {num(v)}
            </button>
          ))}
        </span>
        <button type="button" className={`${btn} ${btnOff}`} onClick={() => setSeed((s) => s + 1)}>Run again</button>
      </div>
      <p className="min-h-[3.2em] text-[15px] leading-[1.6] text-q-body2 [&_b]:font-mono [&_b]:font-medium [&_b]:text-q-fg" aria-live="polite">
        {cap.phase === 0 && <>Trying <b>{num(n)}</b> settings of a rule with no edge{n > 140 ? " (drawing 140 of them)" : ""}.</>}
        {cap.phase === 1 && (
          <>
            The optimiser picks the best: <b>{r(cap.rin)}</b> over 300 trades, <b>t {t(cap.tin)}</b>.
            {cap.tin >= 3 ? " That clears the usual bar for a real edge." : cap.tin >= 2 ? " That clears the usual bar of 2 for a single test." : ""}
          </>
        )}
        {cap.phase === 2 && (
          <>
            Best of <b>{num(n)}</b> on the tested years: <b>t {t(cap.tin)}</b>. The same setting on unseen years: <b>{r(cap.rout)}</b>,{" "}
            <b>t {t(cap.tout)}</b>. The dotted line is what the tested years promised.
          </>
        )}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------- pipeline ---- */

type Step = { t: string; d: string; l: string; o: string; v: keyof typeof scenes };
const STEPS: Step[] = [
  { v: "kit", t: "Test the tester first", d: "Before anything is judged, fake edges of known size are planted in worthless rules made from real prices. The judging code runs unchanged and I count what it catches and what slips through.", l: "A certificate, measured again after any change to the judging code. No certificate, no verdicts.", o: "Not described. I found no report of what size of edge a tester could or could not detect." },
  { v: "seal", t: "Hold data back, physically", d: "Prices come from recorded ticks. Everything from 1 July 2023 on is sealed: it is not on the disk the search runs on. The earlier years are split again into a find half and a locked check half.", l: "A script cannot peek at sealed years, because the files are not there. Every opening of held-back data is logged.", o: "All history is available to every run. MetaTrader 5 can reserve the last part as a forward period; nothing stops you rerunning it." },
  { v: "write", t: "Write it down before the test", d: "The rule in plain words, the exact settings to be tried and the pass mark are committed and pushed before a single trade is scored. A registry is checked first so the same test is never quietly run twice.", l: "155 hypotheses and 393 registered tests so far. The judge refuses a family that was scored before it was declared.", o: "Nothing asks what you expected. You can change the rule after seeing the result as often as you like." },
  { v: "cost", t: "Charge what the broker charges", d: "Each trade pays the broker's measured spread for that minute of the day, commission, and the overnight swap for the nights it is held. A fill is a price an order could really have had.", l: "Spread by minute of day as a fraction of price, swaps by date where I have them. A stress run uses the worst tenth of spreads.", o: "MetaTrader 5 on real ticks carries the true bid and ask and can delay orders. MetaTrader 4 uses one spread per test. TradingView describes commission and slippage settings." },
  { v: "twin", t: "Compare with random twins", d: "Every trade gets ten random twins with the same market, side and holding time. A second judge compares the rule with the market's own drift. The lower of the two scores is the one that counts.", l: "A rule must beat chance entries, not just make money. Long-only rules in a rising market get no free pass.", o: "MetaTrader reports the rule alone. TradingView adds a buy-and-hold line. None has a random-entry benchmark." },
  { v: "luck", t: "Judge the whole search at once", d: "Every setting that was tried stays in the result. The luck test reshuffles the days thousands of times and asks how good the best of that many worthless settings would look. A ledger counts every setting since the first round.", l: "898,604 settings in the hunt's ledger so far. A family passes only if its best beats the best of luck nine times in ten.", o: "The optimiser lists the passes of a run and sorts them by profit or another criterion. The number tried does not change how the top one is reported." },
  { v: "read", t: "One read of unseen data", d: "A rule that survives is frozen, then run once on data it has never touched. The read is recorded. There is no second attempt with a tweak: a changed rule is the same idea and the data is spent.", l: "One read per idea, logged before it opens, with the pass mark already written.", o: "MetaTrader 5's forward test reruns the top 10% or 25% of passes on the later period. A useful check, though you may still choose among them." },
  { v: "fwd", t: "Then wait for months that have not happened", d: "A pass at the first door earns forward scoring only: the frozen rule is scored on new months as they arrive. Small real money may start after three good forward months. Proof, and any claim, needs the money door.", l: "13 rules through the first door, 9 of them scored forward so far. None through the money door yet. For a modest edge that takes years.", o: "You can run an EA on a demo account or paper trade on TradingView. That is your own discipline; the tester does not ask for it." },
];

const VW = 640, VH = 190;
const noise = (() => {
  const r = rng(11);
  return Array.from({ length: 200 }, () => r());
})();

const scenes = {
  kit(sv: SVGSVGElement, k: number) {
    tx(sv, 20, 24, "worthless rules + planted edges");
    tx(sv, VW - 20, 24, "caught", { "text-anchor": "end", fill: C.up });
    el("line", { x1: VW * 0.55, x2: VW * 0.55, y1: 36, y2: VH - 14, stroke: C.s1, "stroke-width": 2, "stroke-dasharray": "5 5" }, sv);
    tx(sv, VW * 0.55, VH - 2, "the judge", { "text-anchor": "middle", fill: C.s1 });
    for (let i = 0; i < 60; i++) {
      const planted = i % 4 === 0, y = 44 + noise[i] * (VH - 70), caught = planted && noise[i + 60] < 0.72, leak = !planted && noise[i + 60] < 0.07;
      const p = clamp01(k * 1.6 - noise[i + 120] * 0.6);
      const xe = caught || leak ? VW * 0.62 + noise[i + 100] * (VW * 0.34) : VW * 0.55 - 14 - noise[i + 30] * 150;
      const xs = 24 + noise[i + 90] * 120, x = xs + (Math.max(xe, xs) - xs) * ease(p);
      el("circle", { cx: x, cy: y, r: planted ? 5 : 3.2, fill: planted ? C.up : leak && p > 0.9 ? C.dn : C.truth, opacity: planted ? 1 : 0.85 }, sv);
    }
  },
  seal(sv: SVGSVGElement, k: number) {
    const x0 = 30, x1 = VW - 30, y = 80, h = 46, X = (t: number) => x0 + ((t - 2006) / (2027 - 2006)) * (x1 - x0);
    const parts: [number, number, string, string, string][] = [
      [2006, 2020.5, "find half", "#16233f", C.s1],
      [2020.5, 2023.5, "check half", "#1c1a12", C.s2],
      [2023.5, 2027, "sealed", C.card, C.dn],
    ];
    parts.forEach(([a, b, name, fill, stroke], i) => {
      const o = clamp01(k * 3 - i * 0.6);
      el("rect", { x: X(a), y, width: X(b) - X(a) - 3, height: h, rx: 6, fill, stroke, "stroke-width": 1.5, opacity: o }, sv);
      tx(sv, (X(a) + X(b)) / 2, y + h / 2 + 4, name, { "text-anchor": "middle", fill: C.fg, opacity: o, "font-size": 10.5 });
    });
    [2006, 2010, 2015, 2020, 2025].forEach((v) => tx(sv, X(v), y + h + 22, String(v), { "text-anchor": "middle" }));
    if (k > 0.7) {
      const a = (k - 0.7) / 0.3, xx = X(2025.2), yy = y - 30 - (1 - a) * 10;
      el("rect", { x: xx - 11, y: yy, width: 22, height: 18, rx: 3, fill: C.dn, opacity: a }, sv);
      el("path", { d: `M${xx - 6} ${yy} v-7 a6 6 0 0 1 12 0 v7`, fill: "none", stroke: C.dn, "stroke-width": 2.5, opacity: a }, sv);
    }
    tx(sv, x0, 40, "data the search may read");
    tx(sv, X(2022), 66, "locked", { "text-anchor": "middle", fill: C.s2, opacity: clamp01(k * 3 - 0.6) });
    tx(sv, x1, 40, "one read, once", { "text-anchor": "end", fill: C.dn });
  },
  write(sv: SVGSVGElement, k: number) {
    const lines = ["hypothesis: the rule, in plain words", "settings to try: 20, listed", "pass mark: written now", "registry: not tested before", "committed and pushed"];
    lines.forEach((s, i) => {
      const a = clamp01(k * lines.length * 1.15 - i);
      tx(sv, 60, 40 + i * 30, s.slice(0, Math.round(s.length * a)), { fill: i === 4 ? C.up : C.fg, "font-size": 13 });
      if (a >= 1) tx(sv, 36, 40 + i * 30, "✓", { fill: C.up, "font-size": 13 });
    });
    if (k > 0.92) {
      el("rect", { x: VW - 190, y: 66, width: 160, height: 54, rx: 8, fill: "none", stroke: C.s1, "stroke-width": 2 }, sv);
      tx(sv, VW - 110, 90, "now the test", { "text-anchor": "middle", fill: C.s1, "font-size": 12 });
      tx(sv, VW - 110, 108, "may run", { "text-anchor": "middle", fill: C.s1, "font-size": 12 });
    }
  },
  cost(sv: SVGSVGElement, k: number) {
    const x0 = 40, x1 = VW - 30, yb = 150, X = (t: number) => x0 + t * (x1 - x0);
    tx(sv, x0, 26, "spread through the trading day");
    let d = "";
    for (let i = 0; i <= 120; i++) {
      const t = i / 120;
      const sp = 10 + 60 * Math.exp(-Math.pow((t - 0.02) / 0.03, 2)) + 34 * Math.exp(-Math.pow((t - 0.62) / 0.012, 2)) + 18 * Math.exp(-Math.pow((t - 0.97) / 0.03, 2)) + noise[i] * 4;
      if (t <= k) d += (d ? "L" : "M") + X(t).toFixed(1) + " " + (yb - sp).toFixed(1);
    }
    if (d) {
      el("path", { d: d + `L${X(Math.min(1, k))} ${yb}L${x0} ${yb}Z`, fill: "rgba(242,184,75,.15)" }, sv);
      el("path", { d, fill: "none", stroke: C.s2, "stroke-width": 2 }, sv);
    }
    el("line", { x1: x0, x2: x1, y1: yb - 16, y2: yb - 16, stroke: C.muted, "stroke-dasharray": "5 5" }, sv);
    tx(sv, x1, yb - 22, "one fixed spread", { "text-anchor": "end" });
    ([[0.02, "open"], [0.62, "news"], [0.97, "roll"]] as [number, string][]).forEach(([t, s]) => tx(sv, X(t), yb + 18, s, { "text-anchor": "middle" }));
  },
  twin(sv: SVGSVGElement, k: number) {
    const x0 = 30, x1 = VW - 30, n = 80, X = (i: number) => x0 + (i / n) * (x1 - x0), Y = (v: number) => 150 - v * 1.5;
    for (let j = 0; j < 10; j++) {
      let c = 0, d = `M${x0} ${Y(0)}`;
      for (let i = 1; i <= n * k; i++) {
        c += (noise[(i * 7 + j * 13) % 200] - 0.47) * 3.4;
        d += "L" + X(i).toFixed(1) + " " + Y(c).toFixed(1);
      }
      el("path", { d, fill: "none", stroke: C.muted, "stroke-width": 1.2, opacity: 0.6 }, sv);
    }
    let c = 0, d = `M${x0} ${Y(0)}`;
    for (let i = 1; i <= n * k; i++) {
      c += (noise[(i * 3 + 5) % 200] - 0.26) * 3.6;
      d += "L" + X(i).toFixed(1) + " " + Y(c).toFixed(1);
    }
    el("path", { d, fill: "none", stroke: C.s1, "stroke-width": 2.6 }, sv);
    tx(sv, x0, 24, "the rule", { fill: C.s1 });
    tx(sv, x0 + 80, 24, "ten random twins");
    if (k === 1) {
      tx(sv, x1, 60, "the gap is", { "text-anchor": "end", fill: C.fg });
      tx(sv, x1, 76, "what timing earned", { "text-anchor": "end", fill: C.fg });
    }
  },
  luck(sv: SVGSVGElement, k: number) {
    const x0 = 40, x1 = VW - 30, yb = 160, X = (v: number) => x0 + ((v + 4) / 9.5) * (x1 - x0);
    for (let i = 0; i < 60; i++) {
      const v = -4 + (i * 8) / 60, h = 110 * Math.exp((-v * v) / 2) * Math.min(1, k * 2);
      el("rect", { x: X(v), y: yb - h, width: (x1 - x0) / 72, height: h, fill: C.bar }, sv);
    }
    if (k > 0.5) {
      const a = Math.min(1, (k - 0.5) / 0.25);
      el("rect", { x: X(3.2), y: 30, width: X(4.6) - X(3.2), height: yb - 30, fill: `rgba(240,113,120,${0.18 * a})` }, sv);
      tx(sv, X(3.9), 24, "best of luck", { "text-anchor": "middle", fill: C.dn, opacity: a });
    }
    if (k > 0.75) {
      const a = (k - 0.75) / 0.25, xb = X(1 + 3 * ease(a));
      el("line", { x1: xb, x2: xb, y1: 44, y2: yb, stroke: C.s1, "stroke-width": 3 }, sv);
      tx(sv, xb - 6, 58, "real best", { "text-anchor": "end", fill: C.s1 });
    }
    [-4, -2, 0, 2, 4].forEach((v) => tx(sv, X(v), yb + 18, "t " + v, { "text-anchor": "middle" }));
    tx(sv, x0, 24, "every setting tried");
  },
  read(sv: SVGSVGElement, k: number) {
    const x = VW / 2 - 150, y = 50, w = 300, h = 96;
    el("rect", { x, y, width: w, height: h, rx: 10, fill: C.card, stroke: k > 0.55 ? C.s1 : C.dn, "stroke-width": 2 }, sv);
    if (k <= 0.55) {
      tx(sv, VW / 2, y + h / 2 - 4, "unseen years", { "text-anchor": "middle", fill: C.fg, "font-size": 14 });
      tx(sv, VW / 2, y + h / 2 + 16, "sealed", { "text-anchor": "middle", fill: C.dn });
    } else {
      const b = (k - 0.55) / 0.45;
      let d = "";
      for (let i = 0; i <= 60 * b; i++) d += (i ? "L" : "M") + (x + 14 + (i * (w - 28)) / 60).toFixed(1) + " " + (y + h - 18 - i * 0.9 - (noise[i] - 0.5) * 16).toFixed(1);
      el("path", { d, fill: "none", stroke: C.s1, "stroke-width": 2.4 }, sv);
      tx(sv, VW / 2, y - 10, "read 1 of 1, recorded", { "text-anchor": "middle", fill: C.s1 });
    }
    tx(sv, VW / 2, y + h + 26, k === 1 ? "spent: no second look" : "frozen rule, pass mark already written", { "text-anchor": "middle", opacity: Math.min(1, k * 1.8) });
  },
  fwd(sv: SVGSVGElement, k: number) {
    const stages = [["first door", "13 in"], ["forward months", "scored as they arrive"], ["small money", "after 3 good months"], ["money door", "t above 3: 0 so far"]], w = (VW - 60) / 4;
    stages.forEach((s, i) => {
      const a = clamp01(k * 4.4 - i), x = 30 + i * w;
      el("rect", { x: x + 4, y: 56, width: w - 18, height: 70, rx: 10, fill: C.card, stroke: i === 3 ? C.up : C.s1, "stroke-width": 1.6, opacity: a }, sv);
      tx(sv, x + w / 2 - 5, 86, s[0], { "text-anchor": "middle", fill: C.fg, opacity: a, "font-size": 13 });
      tx(sv, x + w / 2 - 5, 106, s[1], { "text-anchor": "middle", opacity: a, "font-size": 10 });
      if (i < 3) el("path", { d: `M${x + w - 12} 91 l10 0 m-5 -5 l5 5 l-5 5`, fill: "none", stroke: C.muted, "stroke-width": 1.6, opacity: a }, sv);
    });
    el("line", { x1: 30, x2: VW - 30, y1: 150, y2: 150, stroke: C.grid }, sv);
    el("circle", { cx: 30 + ease(k) * (VW - 60 - w * 0.6) + w * 0.3, cy: 150, r: 5, fill: C.s1 }, sv);
    tx(sv, 30, 172, "Nov 2026");
    tx(sv, VW - 30, 172, "years", { "text-anchor": "end" });
  },
};

// The lab's eight steps: pick one, or let it play through once it is in view.
export function Pipeline() {
  const box = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const [cur, setCur] = useState(0);
  const [auto, setAuto] = useState(false);
  const [seen, setSeen] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const node = box.current;
    if (!node) return;
    return onceInView(node, () => {
      setSeen(true);
      setAuto(!reduced());
    }, 0.25);
  }, []);

  useEffect(() => {
    const sv = svg.current;
    if (!sv) return;
    const scene = scenes[STEPS[cur].v];
    const draw = (k: number) => {
      sv.innerHTML = "";
      scene(sv, k);
    };
    setProgress(0);
    if (!seen) return draw(1);
    let timer = 0;
    const stop = run(2600, draw, () => {
      if (!auto) return;
      const t0 = performance.now(), hold = 5200;
      const tick = () => {
        const p = (performance.now() - t0) / hold;
        setProgress(Math.min(1, p));
        if (p >= 1) {
          if (cur + 1 < STEPS.length) setCur(cur + 1);
          else setAuto(false);
        }
        else timer = window.setTimeout(tick, 80);
      };
      tick();
    });
    return () => {
      stop();
      window.clearTimeout(timer);
    };
  }, [cur, auto, seen]);

  const s = STEPS[cur];
  return (
    <div ref={box} className="grid gap-4 md:grid-cols-[250px_minmax(0,1fr)]">
      <div role="group" aria-label="Steps" className="flex flex-col gap-1.5">
        {STEPS.map((st, i) => (
          <button key={st.v} type="button" aria-pressed={i === cur}
            onClick={() => {
              setAuto(false);
              setSeen(true);
              setCur(i);
            }}
            className={`relative grid min-h-[44px] grid-cols-[26px_minmax(0,1fr)] items-center gap-2.5 overflow-hidden rounded-lg border px-3 py-1.5 text-left text-[13.5px] leading-[1.3] transition-colors ${i === cur ? "border-q-blue bg-[rgba(77,141,255,.1)] text-q-fg" : "border-q-edge2 bg-q-chip text-q-body2 hover:border-q-blue"}`}>
            <span className={`grid h-[24px] w-[24px] place-items-center rounded-full border font-mono text-[11.5px] ${i === cur ? "border-q-blue bg-q-blue text-white" : "border-q-faint2 text-q-muted"}`}>{i + 1}</span>
            <span>{st.t}</span>
            {i === cur && auto && <span className="absolute bottom-0 left-0 h-0.5 bg-q-blue" style={{ width: `${progress * 100}%` }} />}
          </button>
        ))}
      </div>
      <div className="flex min-w-0 flex-col gap-3 rounded-xl border border-q-edge bg-q-card p-[clamp(14px,2vw,20px)] md:min-h-[500px]">
        <svg ref={svg} viewBox={`0 0 ${VW} ${VH}`} preserveAspectRatio="xMidYMid meet" className="block h-[190px] w-full" role="img" aria-label={`Diagram: ${s.t}`} />
        <h3 className="text-[20px] font-bold tracking-[-0.015em]">{cur + 1}. {s.t}</h3>
        <p className="text-[15.5px] leading-[1.65] text-q-body2">{s.d}</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="border-l-[3px] border-q-blue pl-3 text-[14px] leading-[1.55] text-q-muted">
            <b className="block text-[13px] font-semibold text-q-fg">My lab</b>
            {s.l}
          </div>
          <div className="border-l-[3px] border-q-edge2 pl-3 text-[14px] leading-[1.55] text-q-muted">
            <b className="block text-[13px] font-semibold text-q-fg">MetaTrader and TradingView</b>
            {s.o}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------- inside one bar ---- */

type Pt = [number, number];
const BAR = (() => {
  const O = 99, Hh = 105, Ll = 95, Cc = 101;
  const r = rng(5), NTK = 300;
  const way: Pt[] = [[0, 99], [0.12, 100.2], [0.3, 105], [0.42, 102.5], [0.6, 98], [0.76, 95], [0.9, 99.5], [1, 101]];
  const truth: Pt[] = [];
  for (let i = 0; i <= NTK; i++) {
    const t = i / NTK;
    let j = 0;
    while (way[j + 1][0] < t) j++;
    const [a, pa] = way[j], [b, pb] = way[j + 1];
    const p = pa + ((pb - pa) * (t - a)) / (b - a) + (r() - 0.5) * 0.5 * Math.sin((Math.PI * (t - a)) / (b - a));
    truth.push([t, Math.max(Ll, Math.min(Hh, p))]);
  }
  truth[0][1] = O;
  truth[NTK][1] = Cc;
  const m1: number[][] = [];
  for (let b = 0; b < 5; b++) {
    const seg = truth.filter((p) => p[0] >= b / 5 && p[0] <= (b + 1) / 5).map((p) => p[1]);
    m1.push([seg[0], Math.max(...seg), Math.min(...seg), seg[seg.length - 1]]);
  }
  // TradingView's documented rule: if the open is nearer the high, assume open, high, low, close; else low first.
  const walk = (o: number, h: number, l: number, c: number, t0: number, t1: number): Pt[] =>
    (h - o < o - l ? [o, h, l, c] : [o, l, h, c]).map((p, i) => [t0 + ((t1 - t0) * i) / 3, p] as Pt);
  const dense = (pts: Pt[]) => {
    const out: Pt[] = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [a, pa] = pts[i], [b, pb] = pts[i + 1], n = Math.max(2, Math.round((b - a) * 240));
      for (let j = 0; j < n; j++) out.push([a + ((b - a) * j) / n, pa + ((pb - pa) * j) / n]);
    }
    out.push(pts[pts.length - 1]);
    return out;
  };
  const minutes = dense(m1.flatMap((b, i) => walk(b[0], b[1], b[2], b[3], i / 5, (i + 1) / 5)));
  const rz = rng(9);
  const zig = minutes.map(([t, p], i) => [t, Math.max(Ll, Math.min(Hh, p + (i % 6 < 3 ? 0.28 : -0.28) * rz()))] as Pt);
  const modes: { n: string; p: Pt[]; sp: null | number | "var" | "min"; c: string; note: string }[] = [
    { n: "TradingView, default", p: dense(walk(O, Hh, Ll, Cc, 0, 1)), sp: null, note: "A guess from four prices", c: "It sees four prices. The open is nearer the low, so by its documented rule it assumes open, low, high, close. The stop is touched first." },
    { n: "TradingView, bar magnifier", p: minutes, sp: null, note: "Lower-timeframe bars, each still guessed", c: "On a Premium plan it reads lower-timeframe bars inside the bar (30-second ones on a five-minute chart; drawn here as one-minute), each still only four prices. Now the rise comes first." },
    { n: "MetaTrader 4, every tick", p: zig, sp: 0.5, note: "Made-up ticks, one fixed spread", c: "It makes up ticks that thread through the smallest bars it holds. With one-minute history the order comes out right. Prices are bid only, with one fixed spread for the whole test." },
    { n: "MetaTrader 5, real ticks", p: truth, sp: "var", note: "Recorded ticks, real bid and ask", c: "It replays the ticks the broker recorded, with the real bid and ask and the spread of that moment. This is the finest view of the four, and it can delay your orders too." },
    { n: "My lab", p: minutes, sp: "min", note: "One-minute bars from ticks, spread by minute", c: "One-minute bars built from recorded ticks, charged the broker's measured spread for that minute of the day. Coarser than MetaTrader 5's real ticks; the care goes into costs and into judging the result." },
  ];
  return { O, Hh, Ll, Cc, EN: 99, SL: 96, TP: 102, truth, modes };
})();

// One five-minute bar with the stop and the target both inside it, as each tool fills it.
export function BarFill() {
  const svg = useRef<SVGSVGElement>(null);
  const [cur, setCur] = useState(0);
  const [tick, setTick] = useState(0);
  const [res, setRes] = useState(0);
  const first = useRef(true);

  useEffect(() => {
    const sv = svg.current;
    if (!sv) return;
    const { O, Hh, Ll, Cc, EN, SL, TP, truth } = BAR, m = BAR.modes[cur];
    let hi = m.p.length - 1, out = 0;
    for (let i = 0; i < m.p.length; i++) {
      if (m.p[i][1] >= TP) {
        hi = i;
        out = 1;
        break;
      }
      if (m.p[i][1] <= SL) {
        hi = i;
        out = -1;
        break;
      }
    }
    let shown = 99;
    const draw = (k: number) => {
      sv.innerHTML = "";
      const W = sv.clientWidth, H = 340, L = 40, R = 52, T = 28, B = 28, cw = Math.min(64, W * 0.13);
      if (!W) return;
      const X = (t: number) => L + cw + 22 + t * (W - L - R - cw - 22), Y = (v: number) => T + ((106 - v) / 12) * (H - T - B);
      const line = (pts: Pt[]) => pts.map(([t, p], i) => (i ? "L" : "M") + X(t).toFixed(1) + " " + Y(p).toFixed(1)).join("");
      [96, 99, 102, 105].forEach((v) => {
        el("line", { x1: L, x2: W - R, y1: Y(v), y2: Y(v), stroke: C.grid }, sv);
        tx(sv, L - 6, Y(v) + 4, String(v), { "text-anchor": "end" });
      });
      const xc = L + cw / 2;
      el("line", { x1: xc, x2: xc, y1: Y(Hh), y2: Y(Ll), stroke: C.muted, "stroke-width": 1.5 }, sv);
      el("rect", { x: xc - cw * 0.3, y: Y(Cc), width: cw * 0.6, height: Y(O) - Y(Cc), fill: C.muted }, sv);
      tx(sv, xc, H - 8, W > 520 ? "the bar" : "bar", { "text-anchor": "middle" });
      tx(sv, X(0.5), H - 8, W > 520 ? "the same five minutes, stretched out" : "stretched out", { "text-anchor": "middle" });
      ([[EN, C.s1, "entry"], [SL, C.dn, "stop"], [TP, C.up, "target"]] as [number, string, string][]).forEach(([v, c, s]) => {
        el("line", { x1: X(0), x2: W - R, y1: Y(v), y2: Y(v), stroke: c, "stroke-width": 1.6, "stroke-dasharray": v === EN ? "" : "6 4" }, sv);
        tx(sv, W - R + 6, Y(v) + 4, s, { fill: c });
      });
      el("path", { d: line(truth), fill: "none", stroke: C.truth, "stroke-width": 1.2, opacity: 0.8 }, sv);
      const n = Math.max(1, Math.round(k * 1.25 * hi)), pts = m.p.slice(0, Math.min(n, hi) + 1);
      if (m.sp) {
        const sw = (i: number) => (m.sp === "var" ? 0.25 + 1.3 * Math.exp(-Math.pow((pts[i][0] - 0.34) / 0.03, 2)) : m.sp === "min" ? 0.3 + (Math.floor(pts[i][0] * 5) === 1 ? 0.9 : 0) : (m.sp as number));
        let d = pts.map(([t, p], i) => (i ? "L" : "M") + X(t).toFixed(1) + " " + Y(p + sw(i)).toFixed(1)).join("");
        for (let i = pts.length - 1; i >= 0; i--) d += "L" + X(pts[i][0]).toFixed(1) + " " + Y(pts[i][1]).toFixed(1);
        el("path", { d: d + "Z", fill: "rgba(242,184,75,.22)" }, sv);
        tx(sv, W - R, T - 10, "shaded: the spread", { "text-anchor": "end", fill: C.s2 });
      }
      el("path", { d: line(pts), fill: "none", stroke: C.fg, "stroke-width": 2.2, "stroke-linejoin": "round" }, sv);
      const [lt, lp] = pts[pts.length - 1];
      el("circle", { cx: X(lt), cy: Y(lp), r: 5, fill: C.fg }, sv);
      if (W > 560 || !m.sp) tx(sv, X(0) + 4, T - 10, m.note, { fill: C.fg });
      const done = n >= hi ? out : 0;
      if (done) {
        const col = done > 0 ? C.up : C.dn;
        el("circle", { cx: X(lt), cy: Y(lp), r: 11, fill: "none", stroke: col, "stroke-width": 2.5 }, sv);
        tx(sv, Math.min(X(lt) + 16, W - R - 44), Y(lp) + (done > 0 ? -14 : 22), done > 0 ? "+1R" : "−1R", { fill: col, "font-size": 15 });
      }
      if (done !== shown) {
        shown = done;
        setRes(done);
      }
    };
    draw(1);
    const ro = new ResizeObserver(() => draw(1));
    ro.observe(sv);
    let stop = () => {};
    let unview = () => {};
    const play = () => {
      stop = run(3600, draw);
    };
    if (first.current) {
      first.current = false;
      unview = onceInView(sv, play);
    } else play();
    return () => {
      ro.disconnect();
      stop();
      unview();
    };
  }, [cur, tick]);

  const m = BAR.modes[cur];
  return (
    <div className="flex flex-col gap-3">
      <div role="group" aria-label="Tool" className="flex flex-wrap gap-2">
        {BAR.modes.map((x, i) => (
          <button key={x.n} type="button" aria-pressed={i === cur} className={`${btn} ${i === cur ? btnOn : btnOff}`}
            onClick={() => {
              setCur(i);
              setTick((t) => t + 1);
            }}>
            {x.n}
          </button>
        ))}
      </div>
      <svg ref={svg} height={340} className="block w-full" role="img" aria-label="Price path inside one five-minute bar as the chosen tool models it, with entry, stop and target" />
      <p className="min-h-[4.8em] text-[15px] leading-[1.6] text-q-body2" aria-live="polite">
        {m.c}{" "}
        {res !== 0 && <b className={`font-mono font-medium ${res > 0 ? "text-q-green" : "text-q-rose"}`}>{res > 0 ? "Result: +1R, a win." : "Result: −1R, a loss."}</b>}
      </p>
      <div>
        <button type="button" className={`${btn} ${btnOff}`} onClick={() => setTick((t) => t + 1)}>Replay</button>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- side by side ---- */

type Cell = [0 | 1 | 2, string];
const GROUPS = ["All", "Using it", "Prices and fills", "Costs", "Search", "Proof"];
const LEVEL = ["Missing", "Partial", "Strong"];
const LEVEL_TONE = ["text-q-rose", "text-q-amber", "text-q-green"];
const WHO = ["MetaTrader 4", "MetaTrader 5", "TradingView", "My lab"];
const ROWS: [number, string, Cell, Cell, Cell, Cell][] = [
  [1, "Interface", [2, "Tester window with a visual replay"], [2, "Tester window, visual replay, 2D and 3D result charts"], [2, "On the chart, in a browser"], [1, "Code and AI agents today; results as pages. A test screen is being built in AIMS Cortex, my trading app"]],
  [1, "Time to a first result", [2, "Minutes, with an EA in hand"], [2, "Minutes, with an EA in hand"], [2, "Seconds"], [1, "Slow by design: the hypothesis and pass mark are written first"]],
  [1, "Who can use it", [2, "Free with a broker account"], [2, "Free with a broker account; cloud agents are paid"], [1, "Free tier; bar magnifier and deep backtesting need Premium"], [0, "Private today. Planned to ship inside AIMS Cortex"]],
  [1, "Tested code is the traded code", [2, "Yes: the same EA"], [2, "Yes: the same EA"], [1, "A strategy script simulates; live orders need alerts or other tooling"], [0, "Not yet. Rules are Python; live running is planned through AIMS Cortex"]],
  [2, "Detail inside a bar", [1, "Ticks made up from the smallest bars it holds"], [2, "The broker's recorded ticks, or generated ticks"], [1, "A guessed path from four prices; lower-timeframe bars on Premium"], [1, "One-minute or five-minute bars built from recorded ticks"]],
  [2, "Order delays and slippage", [0, "Not described"], [2, "Random or fixed delay on order placing; requotes"], [1, "A fixed slippage in ticks"], [0, "Not modelled, apart from a one-tick-worse stress run"]],
  [2, "Several markets in one test", [0, "One symbol and timeframe per test"], [2, "Yes, multi-currency"], [1, "One chart symbol; other symbols as data"], [2, "Yes: cross-market rules and books of rules"]],
  [2, "Cannot see the future", [2, "Data arrives in time order"], [2, "Data arrives in time order"], [1, "Possible with some settings; the manual warns about it"], [2, "Python makes peeking easy, so every lead gets an automatic cut test"]],
  [3, "Spread", [1, "Bid history plus one spread for the whole test"], [2, "Real bid and ask in real-tick mode"], [0, "No spread model described; commission and slippage instead"], [2, "The broker's measured spread by minute of day, from a recent year"]],
  [3, "Commission and overnight cost", [1, "From the broker's current symbol settings"], [2, "Commission by volume or turnover; symbol settings can be overridden"], [1, "Commission per order, per unit or percent"], [2, "Commission, and swaps for the nights held, by date where known"]],
  [4, "Parameter optimiser", [2, "Full grid or genetic"], [2, "Full grid or genetic, up to 100 million steps before genetic takes over"], [0, "None described"], [1, "None, by choice. Whole grids are screened and every setting counted"]],
  [4, "Computing power", [1, "One machine"], [2, "Every core, a network farm, or a paid cloud of thousands of agents"], [1, "Runs on their servers; limits by plan"], [1, "One PC plus rented cloud jobs; no agent network"]],
  [4, "Held-back data", [0, "By hand"], [2, "Built-in forward period: half, a third, a quarter or a custom date"], [0, "By hand; the manual suggests in-sample and out-of-sample splits"], [2, "Find half, locked check half, and sealed years read once and logged"]],
  [5, "Marks the best down for settings tried", [0, "No. It lists the passes of one run"], [0, "No. It lists the passes of one run"], [0, "No"], [2, "The hunt's ledger counts every setting: 898,604 so far"]],
  [5, "Luck test over the whole search", [0, "No"], [0, "No"], [0, "No"], [2, "Yes, with an overfitting score beside it"]],
  [5, "Compared with random entries", [0, "No"], [0, "No"], [1, "A buy-and-hold line; no random entries"], [2, "Ten random twins per trade, plus the market's drift"]],
  [5, "Rule written before the test", [0, "Not asked for"], [0, "Not asked for"], [0, "Not asked for"], [2, "Required, and checked by the judge"]],
  [5, "Tester checked on known answers", [0, "Not described"], [0, "Not described"], [0, "Not described"], [2, "Certificate from planted edges, redone after any change"]],
  [5, "Forward record on new months", [1, "A demo account, by your own discipline"], [1, "A demo account, by your own discipline"], [1, "Paper trading, by your own discipline"], [2, "Frozen rules scored as months arrive; a tamper-proof record is planned"]],
];

// Capability by capability, with a filter. Each cell says strong, partial or missing in words.
export function CompareTable() {
  const [g, setG] = useState(0);
  const rows = ROWS.filter((r) => !g || r[0] === g);
  return (
    <div className="flex flex-col gap-3">
      <div role="group" aria-label="Filter rows" className="flex flex-wrap gap-2">
        {GROUPS.map((s, i) => (
          <button key={s} type="button" aria-pressed={i === g} className={`${btn} ${i === g ? btnOn : btnOff}`} onClick={() => setG(i)}>{s}</button>
        ))}
      </div>
      <div className="hidden grid-cols-[minmax(0,1.05fr)_repeat(4,minmax(0,1fr))] gap-px overflow-hidden rounded-lg border border-q-edge bg-q-edge md:grid">
        <div className="bg-q-band px-3 py-2 text-[12px] font-semibold">What</div>
        {WHO.map((w) => <div key={w} className="bg-q-band px-3 py-2 text-[12px] font-semibold">{w}</div>)}
      </div>
      <div key={g} className="flex flex-col gap-2">
        {rows.map((r, i) => (
          <div key={r[1]} className="lab-vs-row grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-q-edge bg-q-edge md:grid-cols-[minmax(0,1.05fr)_repeat(4,minmax(0,1fr))]"
            style={{ animationDelay: `${Math.min(i, 8) * 45}ms` }}>
            <div className="col-span-2 bg-q-card px-3 py-2.5 text-[14.5px] font-semibold md:col-span-1">{r[1]}</div>
            {([r[2], r[3], r[4], r[5]] as Cell[]).map((c, j) => (
              <div key={j} className={`px-3 py-2.5 text-[13.5px] leading-[1.45] text-q-muted ${j === 3 ? "bg-[#0f1524]" : "bg-q-card"}`}>
                <span className="block font-mono text-[10.5px] uppercase tracking-[0.06em] text-q-faint md:sr-only">{WHO[j]}</span>
                <span className={`block font-mono text-[11.5px] font-medium ${LEVEL_TONE[c[0]]}`}>{LEVEL[c[0]]}</span>
                {c[1]}
              </div>
            ))}
          </div>
        ))}
      </div>
      <style>{`@keyframes lab-vs-in{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}.lab-vs-row{animation:lab-vs-in .5s ease both}@media(prefers-reduced-motion:reduce){.lab-vs-row{animation:none}}`}</style>
    </div>
  );
}
