import { notFound } from "next/navigation";
import { TradeEntryForm } from "@/features/trades/trade-entry-form";
import { getForwardTests } from "@/lib/data/forward-tests";
import { getJournalEntry } from "@/lib/data/journal-entries";
import { getSetups } from "@/lib/data/setups";
import { getStrategies } from "@/lib/data/strategies";
import { getStrategyVersions } from "@/lib/data/strategy-versions";

export default async function EditTradeRoute({
  params
}: {
  params: Promise<{ tradeId: string }>;
}) {
  const { tradeId } = await params;
  const [trade, forwardTests, strategies, strategyVersions, setups] = await Promise.all([
    getJournalEntry(tradeId),
    getForwardTests(),
    getStrategies(),
    getStrategyVersions(),
    getSetups()
  ]);

  if (!trade) {
    notFound();
  }

  return (
    <TradeEntryForm
      mode="edit"
      trade={trade}
      forwardTests={forwardTests}
      strategies={strategies}
      strategyVersions={strategyVersions}
      setups={setups}
      symbolSuggestions={[]}
    />
  );
}
