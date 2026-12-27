"use client";

import { useState } from "react";
import { C, Replay, el, sgn, tx, useAnim } from "@/components/research/banana-anim";

// Charts for the DAX search report: the best setting beside luck's best, pair wins in each half, and the trail map.
export function LuckLines({ real, luck }: { real: number[]; luck: number[][] }) {
  const all = [...luck.flat(), ...real], hi = Math.ceil(Math.max(...all) / 50) * 50, lo = Math.floor(Math.min(...all) / 50) * 50;
  const [ref, play] = useAnim((svg, k) => {
    svg.innerHTML = "";
    const W = svg.clientWidth || 720, H = W < 480 ? 300 : 360, L = 46, R = 58, T = 14, B = 26, n = real.length;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.setAttribute("height", String(H));
    const X = (i: number) => L + (i / (n - 1)) * (W - L - R), Y = (v: number) => T + ((hi - v) / (hi - lo)) * (H - T - B);
    for (let v = lo; v <= hi; v += 50) {
      el("line", { x1: L, x2: W - R, y1: Y(v), y2: Y(v), stroke: C.grid }, svg);
      tx(svg, L - 7, Y(v) + 4, v + "R", { "text-anchor": "end" });
    }
    tx(svg, L, H - 6, "start");
    tx(svg, W - R, H - 6, "7½ years later", { "text-anchor": "end" });
    const m = Math.max(2, Math.round(k * n));
    const path = (a: number[]) => a.slice(0, m).map((v, i) => (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(v).toFixed(1)).join("");
    luck.forEach((a) => el("path", { d: path(a), fill: "none", stroke: "#6b717b", "stroke-width": 1.3, "stroke-linejoin": "round" }, svg));
    el("path", { d: path(real), fill: "none", stroke: C.s1, "stroke-width": 2.6, "stroke-linejoin": "round" }, svg);
    el("circle", { cx: X(m - 1), cy: Y(real[m - 1]), r: 4, fill: C.s1 }, svg);
    tx(svg, X(m - 1) + 8, Y(real[m - 1]) + 18, sgn(real[m - 1], 0) + "R", { fill: C.fg, "font-size": 13, stroke: C.card, "stroke-width": 4, "paint-order": "stroke" });
  }, 4500, [], true);
  return (
    <div className="flex flex-col gap-3">
      <svg ref={ref} width="100%" role="img" aria-label="The best real setting ends at plus 159R. Eight best settings from histories with no edge end between plus 61R and plus 262R, one of them level with it and one well above." className="block" />
      <div><Replay onClick={play} /></div>
    </div>
  );
}

export type PairRow = { label: string; early: number; late: number };

// One dot a row: how often the change won in the first half of the years. The button slides it to where it stood in the second.
export function PairSplit({ rows }: { rows: PairRow[] }) {
  const [late, setLate] = useState(false);
  const slide = "transition-all duration-700 ease-out motion-reduce:transition-none";
  const ahead = rows.filter((r) => (late ? r.late : r.early) > 50).length;
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <button type="button" onClick={() => setLate(!late)}
          className="min-h-[40px] rounded-lg border border-q-blue bg-q-blue px-4 text-[14px] text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-q-blue">
          {late ? "Back to 2016 to 2019" : "Show the years after"}
        </button>
        <span aria-live="polite" className="text-[14px] text-q-body2">
          <strong className="text-q-fg">{late ? "2020 to June 2023" : "2016 to 2019"}:</strong> {ahead} of {rows.length} win most of their pairs
        </span>
      </div>
      {rows.map((r) => {
        const v = late ? r.late : r.early, c = v > 50 ? C.up : C.dn;
        return (
          <div key={r.label} className="grid items-center gap-x-4 gap-y-1 sm:grid-cols-[220px_minmax(0,1fr)]" role="img" aria-label={`${r.label}: won ${v}% of pairs`}>
            <span className="text-[14px] leading-[1.35] text-q-body2">{r.label}</span>
            <div className="flex items-center gap-3">
              <div className="relative ml-3 h-9 flex-1">
                <div className="absolute inset-x-0 top-1/2 h-px bg-q-line" />
                <div className="absolute inset-y-0 left-1/2 w-px bg-q-edge2" />
                {late && <i className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-q-edge2" style={{ left: `${r.early}%` }} />}
                <i className={`absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full ${slide}`} style={{ left: `${v}%`, background: c }} />
              </div>
              <span className="w-14 text-right font-mono text-[13px] [font-variant-numeric:tabular-nums]" style={{ color: c }}>{v}%</span>
            </div>
          </div>
        );
      })}
      <div className="grid gap-x-4 sm:grid-cols-[220px_minmax(0,1fr)]" aria-hidden>
        <span className="hidden sm:block" />
        <div className="ml-3 mr-[68px] flex justify-between font-mono text-[11px] text-q-muted"><span>never won</span><span>half</span><span>always won</span></div>
      </div>
    </div>
  );
}

// [start in R, distance in ATR, % of pairs won against no trail: all years, 2016 to 2019, 2020 on]
export function TrailMap({ cells }: { cells: number[][] }) {
  const [era, setEra] = useState(0);
  const starts = [...new Set(cells.map((c) => c[0]))].sort((a, b) => a - b), dist = [...new Set(cells.map((c) => c[1]))].sort((a, b) => a - b);
  const shade = (v: number) => (v >= 50 ? `rgba(95,211,141,${0.08 + ((v - 50) / 50) * 0.6})` : `rgba(240,113,120,${0.08 + ((50 - v) / 50) * 0.5})`);
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Choose the years">
        {["All years", "2016 to 2019", "2020 on"].map((t, i) => (
          <button key={t} type="button" aria-pressed={i === era} onClick={() => setEra(i)}
            className={`min-h-[40px] rounded-lg border px-4 text-[14px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-q-blue ${i === era ? "border-q-blue bg-q-blue text-white" : "border-q-edge2 bg-q-inset text-q-fg hover:border-q-blue"}`}>
            {t}
          </button>
        ))}
      </div>
      <table className="w-full table-fixed border-separate border-spacing-[3px] text-center font-mono text-[clamp(11px,3vw,13px)] [font-variant-numeric:tabular-nums]">
        <caption className="sr-only">Share of pairs each trail won against no trail, in per cent</caption>
        <thead>
          <tr className="text-q-muted">
            <th className="w-[24%] text-left font-normal">starts at</th>
            {dist.map((d) => <th key={d} scope="col" className="font-normal">{d} ATR</th>)}
          </tr>
        </thead>
        <tbody>
          {starts.map((s) => (
            <tr key={s}>
              <th scope="row" className="text-left font-normal text-q-body2">{s ? `+${s}R` : "entry"}</th>
              {dist.map((d) => {
                const c = cells.find((x) => x[0] === s && x[1] === d);
                return <td key={d} className="h-9 rounded text-q-fg" style={{ background: c ? shade(c[2 + era]) : "transparent" }}>{c ? c[2 + era] : ""}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
