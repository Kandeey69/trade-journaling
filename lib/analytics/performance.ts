import type { PerformanceStats, Trade } from "@/types/domain";

export function getExecutedTrades(trades: Trade[]) {
  return trades.filter((trade) => trade.entryType === "trade_taken" && typeof trade.realizedR === "number");
}

export function calculateRuleAdherence(trade: Trade) {
  const applicable = trade.ruleChecks.filter((rule) => rule.state !== "not_applicable");
  if (applicable.length === 0) {
    return 0;
  }

  const followed = applicable.filter((rule) => rule.state === "followed").length;
  return Number(((followed / applicable.length) * 100).toFixed(1));
}

export function calculateCumulativeR(trades: Trade[]) {
  let total = 0;

  return getExecutedTrades(trades)
    .slice()
    .sort((a, b) => `${a.date} ${a.entryTime ?? ""}`.localeCompare(`${b.date} ${b.entryTime ?? ""}`))
    .map((trade) => {
      total += trade.realizedR ?? 0;
      return {
        date: trade.date,
        r: Number(total.toFixed(2)),
        tradeId: trade.id
      };
    });
}

export function calculatePerformanceStats(trades: Trade[]): PerformanceStats {
  const executed = getExecutedTrades(trades)
    .slice()
    .sort((a, b) => `${a.date} ${a.entryTime ?? ""}`.localeCompare(`${b.date} ${b.entryTime ?? ""}`));
  const rValues = executed.map((trade) => trade.realizedR ?? 0);
  const wins = rValues.filter((value) => value > 0);
  const losses = rValues.filter((value) => value < 0);
  const breakeven = rValues.filter((value) => value === 0).length;
  const totalR = sum(rValues);
  const grossWins = sum(wins);
  const grossLosses = Math.abs(sum(losses));
  const ruleScores = executed.map(calculateRuleAdherence).filter((score) => Number.isFinite(score));

  return {
    tradeCount: executed.length,
    wins: wins.length,
    losses: losses.length,
    breakeven,
    winRate: executed.length ? (wins.length / executed.length) * 100 : 0,
    totalR,
    averageR: average(rValues),
    expectancy: average(rValues),
    averageWinner: average(wins),
    averageLoser: average(losses),
    profitFactor: grossLosses === 0 ? grossWins : grossWins / grossLosses,
    maxDrawdownR: calculateMaxDrawdown(rValues),
    longestWinStreak: calculateLongestStreak(rValues, "win"),
    longestLossStreak: calculateLongestStreak(rValues, "loss"),
    ruleAdherence: average(ruleScores),
    currentStreak: calculateCurrentStreak(rValues)
  };
}

export function groupPerformanceBy<T extends string>(
  trades: Trade[],
  getKey: (trade: Trade) => T | undefined
) {
  const groups = new Map<T, Trade[]>();

  getExecutedTrades(trades).forEach((trade) => {
    const key = getKey(trade);
    if (!key) {
      return;
    }

    const existing = groups.get(key) ?? [];
    groups.set(key, [...existing, trade]);
  });

  return Array.from(groups.entries()).map(([key, groupTrades]) => ({
    key,
    ...calculatePerformanceStats(groupTrades)
  }));
}

function sum(values: number[]) {
  return values.reduce((total, value) => total + value, 0);
}

function average(values: number[]) {
  if (values.length === 0) {
    return 0;
  }

  return sum(values) / values.length;
}

function calculateMaxDrawdown(rValues: number[]) {
  let peak = 0;
  let equity = 0;
  let maxDrawdown = 0;

  rValues.forEach((value) => {
    equity += value;
    peak = Math.max(peak, equity);
    maxDrawdown = Math.min(maxDrawdown, equity - peak);
  });

  return maxDrawdown;
}

function calculateLongestStreak(rValues: number[], type: "win" | "loss") {
  let longest = 0;
  let current = 0;

  rValues.forEach((value) => {
    const matches = type === "win" ? value > 0 : value < 0;
    current = matches ? current + 1 : 0;
    longest = Math.max(longest, current);
  });

  return longest;
}

function calculateCurrentStreak(rValues: number[]) {
  if (rValues.length === 0) {
    return "0";
  }

  const lastSign = Math.sign(rValues[rValues.length - 1]);
  if (lastSign === 0) {
    return "BE 1";
  }

  let count = 0;
  for (let index = rValues.length - 1; index >= 0; index -= 1) {
    if (Math.sign(rValues[index]) !== lastSign) {
      break;
    }
    count += 1;
  }

  return `${lastSign > 0 ? "W" : "L"} ${count}`;
}
