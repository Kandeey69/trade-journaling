import { TradeDetail } from "@/features/trades/trade-detail";
import { getJournalEntries, getJournalEntry } from "@/lib/data/journal-entries";
import { getSetups } from "@/lib/data/setups";
import { getStrategies } from "@/lib/data/strategies";
import { getStrategyVersions } from "@/lib/data/strategy-versions";

export default async function TradeDetailRoute({
  params
}: {
  params: Promise<{ tradeId: string }>;
}) {
  const { tradeId } = await params;
  const [trade, allTrades, strategies, strategyVersions, setups] = await Promise.all([
    getJournalEntry(tradeId),
    getJournalEntries(),
    getStrategies(),
    getStrategyVersions(),
    getSetups()
  ]);
  const chronological = allTrades
    .slice()
    .sort((a, b) => `${a.date} ${a.entryTime ?? ""}`.localeCompare(`${b.date} ${b.entryTime ?? ""}`));
  const index = chronological.findIndex((item) => item.id === tradeId);

  return (
    <TradeDetail
      trade={trade}
      strategies={strategies}
      strategyVersions={strategyVersions}
      setups={setups}
      previousTradeId={index > 0 ? chronological[index - 1]?.id : undefined}
      nextTradeId={index >= 0 ? chronological[index + 1]?.id : undefined}
    />
  );
}
