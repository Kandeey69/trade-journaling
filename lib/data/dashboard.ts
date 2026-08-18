import { getForwardTests } from "@/lib/data/forward-tests";
import { getJournalEntries } from "@/lib/data/journal-entries";
import { getSetups } from "@/lib/data/setups";
import { getStrategies } from "@/lib/data/strategies";
import { getStrategyVersions } from "@/lib/data/strategy-versions";

export async function getDashboardData(forwardTestId?: string) {
  const [forwardTests, strategies, strategyVersions, setups] = await Promise.all([
    getForwardTests(),
    getStrategies(),
    getStrategyVersions(),
    getSetups()
  ]);

  const selectedTest =
    (forwardTestId ? forwardTests.find((test) => test.id === forwardTestId) : undefined) ??
    forwardTests.find((test) => test.status === "active") ??
    forwardTests[0];

  const trades = selectedTest
    ? await getJournalEntries({ forwardTestId: selectedTest.id })
    : await getJournalEntries();

  return {
    selectedTest,
    forwardTests,
    strategies,
    strategyVersions,
    setups,
    trades
  };
}
