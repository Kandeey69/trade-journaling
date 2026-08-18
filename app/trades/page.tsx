import { TradesPage } from "@/features/trades/trades-page";
import { calculateRuleAdherence } from "@/lib/analytics/performance";
import { getForwardTests } from "@/lib/data/forward-tests";
import { getJournalEntries } from "@/lib/data/journal-entries";
import { getSetups } from "@/lib/data/setups";
import { getStrategies } from "@/lib/data/strategies";
import { getStrategyVersions } from "@/lib/data/strategy-versions";
import type { JournalEntryType, SetupGrade } from "@/types/domain";

export default async function TradesRoute({
  searchParams
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;
  const [allTrades, strategies, setups, forwardTests, strategyVersions] = await Promise.all([
    getJournalEntries({
      dateFrom: params.dateFrom,
      dateTo: params.dateTo,
      forwardTestId: params.forwardTestId,
      strategyId: params.strategyId,
      strategyVersionId: params.strategyVersionId,
      setupId: params.setupId,
      symbol: params.symbol,
      direction: params.direction === "long" || params.direction === "short" ? params.direction : undefined,
      setupGrade: isGrade(params.grade) ? params.grade : undefined,
      entryType: isEntryType(params.entryType) ? params.entryType : undefined
    }),
    getStrategies(),
    getSetups(),
    getForwardTests(),
    getStrategyVersions()
  ]);
  const trades = applyClientSideFilters(allTrades, params);

  return (
    <TradesPage
      trades={trades}
      strategies={strategies}
      setups={setups}
      forwardTests={forwardTests}
      strategyVersions={strategyVersions}
      filters={params}
    />
  );
}

function applyClientSideFilters(trades: Awaited<ReturnType<typeof getJournalEntries>>, params: Record<string, string | undefined>) {
  let filtered = trades;
  const search = params.search?.trim().toLowerCase();
  const minAdherence = params.adherence ? Number(params.adherence) : null;

  if (search) {
    filtered = filtered.filter((trade) =>
      [trade.symbol, trade.direction, trade.thesis, trade.executionNotes, trade.mistake, trade.lessonLearned, trade.postTradeReview, ...trade.customTags]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(search)
    );
  }

  if (Number.isFinite(minAdherence)) {
    filtered = filtered.filter((trade) => calculateRuleAdherence(trade) >= Number(minAdherence));
  }

  const today = new Date().toISOString().slice(0, 10);
  if (params.quick === "today") filtered = filtered.filter((trade) => trade.date === today);
  if (params.quick === "winners") filtered = filtered.filter((trade) => (trade.realizedR ?? 0) > 0);
  if (params.quick === "losers") filtered = filtered.filter((trade) => (trade.realizedR ?? 0) < 0);
  if (params.quick === "violations") filtered = filtered.filter((trade) => calculateRuleAdherence(trade) < 100);
  if (params.quick === "best") filtered = filtered.filter((trade) => trade.setupGrade === "A" || trade.setupGrade === "A+");
  if (params.quick === "week" || params.quick === "month") {
    const now = new Date(`${today}T12:00:00`);
    const start = new Date(now);
    if (params.quick === "week") start.setDate(now.getDate() - 6);
    if (params.quick === "month") start.setDate(1);
    const startDate = start.toISOString().slice(0, 10);
    filtered = filtered.filter((trade) => trade.date >= startDate && trade.date <= today);
  }

  return filtered;
}

function isGrade(value: string | undefined): value is SetupGrade {
  return value === "A+" || value === "A" || value === "B" || value === "C";
}

function isEntryType(value: string | undefined): value is JournalEntryType {
  return (
    value === "trade_taken" ||
    value === "valid_setup_missed" ||
    value === "valid_setup_skipped" ||
    value === "invalid_setup_observed" ||
    value === "no_trade_day"
  );
}
