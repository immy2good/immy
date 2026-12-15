const products = [
  {
    kicker: "Live · Early access",
    title: "AIMS Cortex",
    detail:
      "My Windows desktop trading app for retail traders, currently v1.2.11 and in early access. It runs beside MT4 or MT5 with charts, risk-based order sizing and a Risk Guard that every order passes. Traders can work with Hoot, the built-in AI assistant, or connect Claude Code, Codex or Cursor over MCP or REST.",
    href: "https://aimscortex.com",
    cta: "Visit aimscortex.com ↗",
    extra: { href: "https://downloads.aimscortex.com/iTradeAIMS-Cortex-1.2.11-win-x64.exe", label: "Download for Windows" },
    tags: ["Windows", "MT4 + MT5", "Hoot AI assistant", "MCP"],
  },
  {
    kicker: "Live · Released",
    title: "ChartBridge",
    detail:
      "A live, released TradingView-to-MetaTrader bridge. It turns TradingView alerts into MetaTrader orders, with risk-based sizing, broker symbol mapping and trade logs. I was trading domain lead and MQL4/MQL5 developer: I owned the MT4 and MT5 EAs and the MetaTrader integration, tested the full signal path end to end, and contributed to the React/Next.js front end.",
    href: "https://chartbridge.com",
    cta: "Visit chartbridge.com ↗",
    tags: ["TradingView", "MetaTrader", "MQL4 / MQL5", "React / Next.js"],
  },
];

export function LiveProducts() {
  return (
    <section id="products" className="scroll-mt-[72px] border-t border-q-line">
      <div className="wrap flex flex-wrap gap-x-12 gap-y-6 py-[clamp(64px,8vw,104px)]">
        <h2 className="flex-[1_1_220px] text-[32px] font-bold tracking-[-0.03em]">Live products</h2>
        <div className="flex-[3_1_560px]">
          {products.map((p) => (
            <div key={p.href} className="flex flex-wrap items-baseline gap-x-6 gap-y-2 border-t border-q-line py-[22px]">
              <span className="flex-[0_0_180px] font-mono text-xs text-q-blue">{p.kicker}</span>
              <div className="flex-[1_1_280px]">
                <div className="text-[22px] font-bold tracking-[-0.02em]">{p.title}</div>
                <p className="mt-1 text-[15px] leading-[1.55] text-q-muted">{p.detail}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {p.tags.map((t) => (
                    <span key={t} className="rounded-full bg-q-chip px-2.5 py-[5px] text-xs text-q-body2">
                      {t}
                    </span>
                  ))}
                </div>
                <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[15px] font-semibold">
                  <a href={p.href} target="_blank" rel="noopener noreferrer">
                    {p.cta}
                  </a>
                  {p.extra && (
                    <a href={p.extra.href} className="text-q-muted hover:text-q-blue">
                      {p.extra.label}
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
