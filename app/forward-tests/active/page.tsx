import { ForwardTestsPage } from "@/features/forward-tests/forward-tests-page";
import { getForwardTests } from "@/lib/data/forward-tests";
import { getJournalEntries } from "@/lib/data/journal-entries";
import { getStrategies } from "@/lib/data/strategies";
import { getStrategyVersions } from "@/lib/data/strategy-versions";

export default async function ActiveForwardTestsRoute() {
  const [forwardTests, strategies, strategyVersions, trades] = await Promise.all([
    getForwardTests(),
    getStrategies(),
    getStrategyVersions(),
    getJournalEntries()
  ]);

  return (
    <ForwardTestsPage
      forwardTests={forwardTests}
      strategies={strategies}
      strategyVersions={strategyVersions}
      trades={trades}
    />
  );
}
