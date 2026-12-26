import type { ComponentType } from "react";
import * as threeStrategies from "./three-strategies-that-held-up";
import * as ict from "./ict-smart-money-concepts-tested";
import * as timing from "./market-timing-folklore";
import * as chaos from "./bill-williams-trading-chaos-tested";
import * as scalping from "./scalping-strategies-tested";
import * as hougaard from "./hougaard-school-run-tested";
import * as hougaardLive from "./tom-hougaard-live-trades-tested";
import * as replicated from "./published-strategies-replicated";
import * as banana from "./banana-dax-trend-rule";
import * as goldGap from "./gold-fair-value-gap-backtest";
import * as labVs from "./lab-vs-metatrader-tradingview";

// Each report's words and charts, by slug. Its listing details live in lib/research.ts.
export const bodies: Record<string, { Lede: ComponentType; Body: ComponentType; toc: { id: string; label: string }[] }> = {
  "three-strategies-that-held-up": threeStrategies,
  "ict-smart-money-concepts-tested": ict,
  "market-timing-folklore": timing,
  "bill-williams-trading-chaos-tested": chaos,
  "scalping-strategies-tested": scalping,
  "hougaard-school-run-tested": hougaard,
  "tom-hougaard-live-trades-tested": hougaardLive,
  "published-strategies-replicated": replicated,
  "banana-dax-trend-rule": banana,
  "gold-fair-value-gap-backtest": goldGap,
  "lab-vs-metatrader-tradingview": labVs,
};
