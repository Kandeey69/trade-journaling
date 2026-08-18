import { ForwardTestDetail } from "@/features/forward-tests/forward-test-detail";
import { getForwardTest } from "@/lib/data/forward-tests";
import { getJournalEntries } from "@/lib/data/journal-entries";
import { getSetups } from "@/lib/data/setups";
import { getStrategies } from "@/lib/data/strategies";
import { getStrategyVersions } from "@/lib/data/strategy-versions";

export default async function ForwardTestDetailRoute({
  params
}: {
  params: Promise<{ testId: string }>;
}) {
  const { testId } = await params;
  const [test, trades, strategies, strategyVersions, setups] = await Promise.all([
    getForwardTest(testId),
    getJournalEntries({ forwardTestId: testId }),
    getStrategies(),
    getStrategyVersions(),
    getSetups()
  ]);

  return (
    <ForwardTestDetail
      test={test}
      trades={trades}
      strategies={strategies}
      strategyVersions={strategyVersions}
      setups={setups}
    />
  );
}
