import { PerformancePage } from "@/features/analytics/performance-page";
import { getJournalEntries } from "@/lib/data/journal-entries";
import { getSetups } from "@/lib/data/setups";
import { getStrategyVersions } from "@/lib/data/strategy-versions";

export default async function PerformanceRoute() {
  const [trades, setups, strategyVersions] = await Promise.all([
    getJournalEntries(),
    getSetups(),
    getStrategyVersions()
  ]);

  return <PerformancePage trades={trades} setups={setups} strategyVersions={strategyVersions} />;
}
