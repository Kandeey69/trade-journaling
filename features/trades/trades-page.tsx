import Link from "next/link";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { JournalFilterBar, type JournalFilterParams } from "@/features/trades/journal-filter-bar";
import { TradeTable } from "@/features/trades/trade-table";
import type { ForwardTest, Setup, Strategy, StrategyVersion, Trade } from "@/types/domain";

export function TradesPage({
  trades,
  strategies,
  setups,
  forwardTests,
  strategyVersions,
  filters
}: {
  trades: Trade[];
  strategies: Strategy[];
  setups: Setup[];
  forwardTests: ForwardTest[];
  strategyVersions: StrategyVersion[];
  filters: JournalFilterParams;
}) {
  return (
    <>
      <PageHeader
        title="Trade Journal"
        description="Review executed trades, missed setups, skipped setups, invalid observations, and no-trade days in one structured journal."
        actions={
          <Link
            href="/trades/new"
            className="inline-flex h-9 items-center gap-2 rounded-md bg-cyan-300 px-3 text-sm font-semibold text-surface-950"
          >
            <Plus className="h-4 w-4" />
            New Trade
          </Link>
        }
      />
      <JournalFilterBar
        filters={filters}
        forwardTests={forwardTests}
        strategies={strategies}
        strategyVersions={strategyVersions}
        setups={setups}
      />
      <TradeTable trades={trades} strategies={strategies} setups={setups} forwardTests={forwardTests} />
    </>
  );
}
