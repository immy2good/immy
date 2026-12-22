"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { dwell, logWidth, steps } from "./steps";

type Fig = { kind: string; rows?: [string, number, string?][] };
type Step = {
  id: string;
  label: string;
  title: string;
  paras: string[];
  list?: { b?: string; t: string }[];
  fig?: Fig;
  note?: string;
  after?: string;
};
type Scene = { setStep: (i: number) => void; setMotion: (on: boolean) => void; destroy: () => void };

const S = steps as unknown as Step[];
const N = S.length;

function Figure({ fig }: { fig: Fig }) {
  if (fig.kind === "funnel")
    return (
      <div className="my-5 grid gap-2.5 text-sm text-q-body2" aria-label="Funnel: tried, through the forward door, proven for money">
        {fig.rows!.map(([l, v, text]) => (
          <div key={l} className="grid grid-cols-[minmax(0,9em)_minmax(0,1fr)_7em] items-center gap-3">
            <span>{l}</span>
            <span className="h-[14px] rounded-sm bg-q-chip">
              <span className="block h-full rounded-sm bg-q-blue" style={{ width: `${logWidth(v, fig.rows![0][1])}%` }} />
            </span>
            <b className="whitespace-nowrap text-right font-mono font-medium text-q-fg">{text}</b>
          </div>
        ))}
      </div>
    );
  if (fig.kind === "timeline")
    return (
      <div className="my-5 flex overflow-hidden rounded-md text-[13px] font-medium leading-tight">
        {[
          ["Find half", "2016 to Jun 2020", 4.5, "bg-q-edge2 text-q-fg"],
          ["Check half", "Jul 2020 to Jun 2023", 3, "bg-q-dash text-q-fg"],
          ["Sealed", "Jul 2023 to Oct 2026", 3.3, "bg-q-chip text-q-body2 ring-1 ring-inset ring-q-edge"],
          ["Forward", "Nov 2026 on", 1.6, "bg-q-blue text-q-bg"],
        ].map(([a, b, f, c]) => (
          <div key={a as string} className={`px-2 py-2.5 ${c}`} style={{ flex: f as number }}>
            <div>{a}</div>
            <div className="mt-1 text-[12px] font-normal opacity-80">{b}</div>
          </div>
        ))}
      </div>
    );
  if (fig.kind === "catch")
    return (
      <div className="my-5 grid gap-2.5 text-sm text-q-body2">
        {fig.rows!.map(([l, v]) => (
          <div key={l} className="grid grid-cols-[minmax(0,7.5em)_minmax(0,1fr)_3.5em] items-center gap-3">
            <span>{l}</span>
            <span className="h-[14px] rounded-sm bg-q-chip">
              <span className="block h-full rounded-sm bg-q-blue" style={{ width: `${v}%` }} />
            </span>
            <b className="text-right font-mono font-medium text-q-fg">{v}%</b>
          </div>
        ))}
      </div>
    );
  if (fig.kind === "stairs")
    return (
      <figure className="my-5">
        <figcaption className="mb-2 text-[13px] text-q-muted">Share of the incubation account risked per trade</figcaption>
        <div className="flex h-[96px] items-end gap-2">
          {[
            ["0.25%", 28],
            ["0.5%", 55],
            ["1%", 100],
          ].map(([v, h]) => (
            <div key={v as string} className="flex h-full flex-1 flex-col justify-end">
              <div className="flex items-end justify-center rounded-sm bg-q-edge2 pb-1 font-mono text-[13px] text-q-fg" style={{ height: `${h}%` }}>
                {v}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-1.5 flex gap-2 text-[12px] leading-tight text-q-muted">
          {["From day one", "6 months, if still positive", "12 months, if evidence has grown"].map((l) => (
            <span key={l} className="flex-1">{l}</span>
          ))}
        </div>
      </figure>
    );
  return null;
}

// Drawn before three.js loads, and kept if WebGL is missing.
function Poster({ cur }: { cur: number }) {
  return (
    <svg viewBox="0 0 400 240" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <rect width="400" height="240" fill="#08090b" />
      <line x1="30" y1="200" x2="380" y2="70" stroke="#1c1f24" strokeWidth="6" />
      {S.slice(2).map((_, k) => {
        const i = k + 2, x = 45 + k * 36, y = 194 - k * 13.4;
        return <rect key={i} x={x - 8} y={y - 22} width="16" height="18" rx="2" fill={i === cur ? "#4d8dff" : "#2c3139"} />;
      })}
      <circle cx="40" cy="222" r="10" fill={cur === 1 ? "#4d8dff" : "#2c3139"} />
    </svg>
  );
}

export function LabExplainer() {
  const [cur, setCur] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [moving, setMoving] = useState(true);
  const [still, setStill] = useState(false);
  const [state, setState] = useState<"poster" | "loading" | "live" | "failed">("poster");
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<HTMLDivElement>(null);
  const scene = useRef<Scene | null>(null);
  const started = useRef(false);
  const reduce = useRef(false);

  const load = useCallback(async () => {
    if (started.current) return;
    started.current = true;
    setState("loading");
    try {
      const [THREE, { mountScene }] = await Promise.all([import("./three-lite"), import("./scene")]);
      scene.current = mountScene(THREE, {
        stage: stage.current!,
        canvas: canvas.current!,
        labels: labels.current!,
        steps: S,
        reduce: reduce.current,
      }) as Scene;
      setState("live");
    } catch {
      setState("failed");
    }
  }, []);

  // Load three.js only when the stage comes near the screen, and autoplay once it is seen.
  useEffect(() => {
    reduce.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setStill(reduce.current);
    // Side by side only: stacked, a step change would move the text under the reader.
    const wide = matchMedia("(min-width: 1024px)").matches;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        load();
        if (!reduce.current && wide) setPlaying(true);
        io.disconnect();
      },
      { rootMargin: "200px" },
    );
    if (stage.current) io.observe(stage.current);
    return () => {
      io.disconnect();
      scene.current?.destroy();
      scene.current = null;
    };
  }, [load]);

  useEffect(() => scene.current?.setStep(cur), [cur, state]);
  useEffect(() => scene.current?.setMotion(moving), [moving, state]);

  useEffect(() => {
    if (!playing) return;
    const id = setTimeout(() => setCur((c) => (c + 1) % N), dwell(S[cur]));
    return () => clearTimeout(id);
  }, [playing, cur]);

  const go = (i: number) => {
    setPlaying(false);
    setCur((i + N) % N);
  };
  const s = S[cur];

  return (
    <section
      aria-label="How the lab works, step by step"
      className="grid overflow-hidden rounded-xl border border-q-line bg-q-card lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]"
      onKeyDown={(e) => {
        if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
        if (e.key === "ArrowRight") go(cur + 1);
        else if (e.key === "ArrowLeft") go(cur - 1);
      }}
    >
      <div className="flex min-w-0 flex-col">
        <div
          ref={stage}
          className="relative h-[clamp(240px,40vh,380px)] overflow-hidden bg-q-bg lg:h-full lg:min-h-[560px]"
          onClick={load}
        >
          {state !== "live" && <Poster cur={cur} />}
          {/* Out of flow: its height attribute must never hold the grid row open. */}
          <canvas
            ref={canvas}
            role="img"
            aria-label="A 3D production line of the lab's stations, with candidate rules dropping out along it"
            className={`absolute inset-0 block h-full w-full ${state === "live" ? "" : "invisible"}`}
          />
          <div
            ref={labels}
            aria-hidden
            className="pointer-events-none absolute inset-0 [&>span.on]:border-q-blue [&>span.on]:bg-q-blue [&>span.on]:text-q-bg [&>span]:absolute [&>span]:-translate-x-1/2 [&>span]:-translate-y-full [&>span]:whitespace-nowrap [&>span]:rounded [&>span]:border [&>span]:border-q-edge [&>span]:bg-q-chip [&>span]:px-2 [&>span]:py-0.5 [&>span]:text-[12px] [&>span]:font-medium [&>span]:text-q-body2"
          />
          {state === "poster" && (
            <button type="button" onClick={load} className="absolute bottom-3 left-3 min-h-[44px] rounded-md border border-q-edge bg-q-chip px-4 text-sm text-q-body2">
              Load the 3D view
            </button>
          )}
          {state === "live" && !still && (
            <button
              type="button"
              onClick={() => setMoving(!moving)}
              className="absolute bottom-3 right-3 min-h-[44px] rounded-md border border-q-edge bg-q-chip px-4 text-sm text-q-body2"
            >
              {moving ? "Stop motion" : "Start motion"}
            </button>
          )}
          {state === "failed" && (
            <p className="absolute bottom-3 left-3 right-3 text-[13px] text-q-muted">The 3D view could not start here. The steps tell the whole story.</p>
          )}
        </div>
        <nav aria-label="Steps" className="border-t border-q-line px-4 py-3 lg:hidden">
          <Controls cur={cur} playing={playing} go={go} setPlaying={setPlaying} />
        </nav>
      </div>
      <div className="flex min-w-0 flex-col border-q-line p-[clamp(20px,3vw,36px)] lg:border-l">
        <div aria-live={playing ? "off" : "polite"}>
          <p className="font-mono text-xs text-q-muted">
            Step {cur + 1} of {N} · {s.label}
          </p>
          <h2 className="mt-3 text-balance text-[clamp(22px,2.2vw,28px)] font-bold leading-[1.15] tracking-[-0.02em]">{s.title}</h2>
          <div className="mt-4 max-w-[62ch] text-[16px] leading-[1.6] text-q-body">
            {s.paras.map((p) => (
              <p key={p} className="mb-3">{p}</p>
            ))}
            {s.fig && s.fig.kind !== "stairs" && <Figure fig={s.fig} />}
            {s.list && (
              <ul className="mb-3 list-disc space-y-1.5 pl-5">
                {s.list.map((li) => (
                  <li key={li.t}>
                    {li.b && <b className="font-semibold text-q-fg">{li.b}: </b>}
                    {li.t}
                  </li>
                ))}
              </ul>
            )}
            {s.fig?.kind === "stairs" && <Figure fig={s.fig} />}
            {s.after && <p className="mb-3">{s.after}</p>}
            {s.note && <p className="mt-2 text-[13px] leading-[1.5] text-q-muted">{s.note}</p>}
          </div>
        </div>
        <nav aria-label="Steps" className="mt-auto hidden pt-6 lg:block">
          <Controls cur={cur} playing={playing} go={go} setPlaying={setPlaying} />
        </nav>
      </div>
    </section>
  );
}

function Controls({ cur, playing, go, setPlaying }: { cur: number; playing: boolean; go: (i: number) => void; setPlaying: (p: boolean) => void }) {
  // Keep the current marker in view by moving the strip alone, never the page.
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = strip.current, dot = el?.children[cur] as HTMLElement | undefined;
    if (el && dot) el.scrollLeft = dot.offsetLeft - (el.clientWidth - dot.offsetWidth) / 2;
  }, [cur]);
  return (
    <>
      <div ref={strip} className="relative flex min-w-0 gap-1 overflow-x-auto">
        {S.map((s, i) => (
          <button
            key={s.id}
            type="button"
            aria-label={`Step ${i + 1}: ${s.label}`}
            aria-current={i === cur ? "step" : undefined}
            onClick={() => go(i)}
            className="grid h-11 w-7 flex-none place-items-center"
          >
            <span className={`block rounded-full ${i === cur ? "h-2.5 w-5 bg-q-blue" : "h-1.5 w-5 bg-q-edge2"}`} />
          </button>
        ))}
      </div>
      <div className="mt-2 flex gap-2">
        <button type="button" onClick={() => go(cur - 1)} className="min-h-[44px] rounded-md border border-q-edge px-4 text-[15px] text-q-fg">
          Back
        </button>
        <button type="button" onClick={() => setPlaying(!playing)} className="min-h-[44px] flex-1 rounded-md bg-q-fg px-4 text-[15px] font-medium text-q-bg">
          {playing ? "Pause" : "Play"}
        </button>
        <button type="button" onClick={() => go(cur + 1)} className="min-h-[44px] rounded-md border border-q-edge px-4 text-[15px] text-q-fg">
          Next
        </button>
      </div>
    </>
  );
}
