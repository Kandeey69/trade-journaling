import assert from "node:assert/strict";
import test from "node:test";
import { calculateCumulativeR, calculatePerformanceStats, calculateRuleAdherence } from "../lib/analytics/performance.ts";
import { formatR } from "../lib/utils/format.ts";
import type { Trade } from "../types/domain.ts";

test("formatR renders signed two-decimal R multiples and zero cleanly", () => {
  assert.equal(formatR(2, { signed: true }), "+2.00R");
  assert.equal(formatR(2.5, { signed: true }), "+2.50R");
  assert.equal(formatR(-1, { signed: true }), "-1.00R");
  assert.equal(formatR(0, { signed: true }), "0R");
});

test("rule adherence excludes not applicable rules", () => {
  const trade = makeTrade({
    ruleChecks: [
      { id: "1", label: "A", state: "followed" },
      { id: "2", label: "B", state: "followed" },
      { id: "3", label: "C", state: "followed" },
      { id: "4", label: "D", state: "followed" },
      { id: "5", label: "E", state: "followed" },
      { id: "6", label: "F", state: "violated" },
      { id: "7", label: "G", state: "not_applicable" },
      { id: "8", label: "H", state: "not_applicable" }
    ]
  });

  assert.equal(calculateRuleAdherence(trade), 83.3);
});

test("performance stats classify wins losses breakeven and calculate expectancy", () => {
  const stats = calculatePerformanceStats([
    makeTrade({ id: "1", realizedR: 2 }),
    makeTrade({ id: "2", realizedR: -1 }),
    makeTrade({ id: "3", realizedR: 0 }),
    makeTrade({ id: "4", entryType: "valid_setup_missed", realizedR: 5 })
  ]);

  assert.equal(stats.tradeCount, 3);
  assert.equal(stats.wins, 1);
  assert.equal(stats.losses, 1);
  assert.equal(stats.breakeven, 1);
  assert.equal(stats.totalR, 1);
  assert.equal(stats.expectancy, 1 / 3);
  assert.equal(stats.profitFactor, 2);
});

test("cumulative R, drawdown, and streaks are calculated from chronological executed trades", () => {
  const trades = [
    makeTrade({ id: "3", date: "2026-08-03", realizedR: 3 }),
    makeTrade({ id: "1", date: "2026-08-01", realizedR: 2 }),
    makeTrade({ id: "2", date: "2026-08-02", realizedR: -1 }),
    makeTrade({ id: "4", date: "2026-08-04", realizedR: -2 })
  ];

  assert.deepEqual(calculateCumulativeR(trades).map((point) => point.r), [2, 1, 4, 2]);

  const stats = calculatePerformanceStats(trades);
  assert.equal(stats.maxDrawdownR, -2);
  assert.equal(stats.longestWinStreak, 1);
  assert.equal(stats.longestLossStreak, 1);
  assert.equal(stats.currentStreak, "L 1");
});

function makeTrade(overrides: Partial<Trade> = {}): Trade {
  return {
    id: "trade",
    entryType: "trade_taken",
    date: "2026-08-17",
    symbol: "NQ",
    market: "Futures",
    direction: "long",
    accountType: "simulation",
    realizedR: 0,
    dayOfWeek: "Monday",
    customTags: [],
    psychology: {},
    ruleChecks: [
      { id: "r1", label: "Rule", state: "followed" }
    ],
    screenshots: [],
    createdAt: "2026-08-17T00:00:00.000Z",
    updatedAt: "2026-08-17T00:00:00.000Z",
    ...overrides
  };
}
