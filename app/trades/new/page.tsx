import { NewTradeForm } from "@/features/trades/new-trade-form";
import { getForwardTests } from "@/lib/data/forward-tests";
import { getRecentSymbols } from "@/lib/data/journal-entries";
import { getSetups } from "@/lib/data/setups";
import { getUserSettings } from "@/lib/data/settings";
import { getStrategies } from "@/lib/data/strategies";
import { getStrategyVersions } from "@/lib/data/strategy-versions";
import { getCurrentTimeInTimezone, getTodayInTimezone } from "@/lib/utils/format";

export default async function NewTradePage() {
  const [forwardTests, strategies, strategyVersions, setups, settings, recentSymbols] = await Promise.all([
    getForwardTests(),
    getStrategies(),
    getStrategyVersions(),
    getSetups(),
    getUserSettings(),
    getRecentSymbols()
  ]);
  const activeTests = forwardTests.filter((test) => test.status === "active");

  return (
    <NewTradeForm
      mode="create"
      forwardTests={forwardTests}
      strategies={strategies}
      strategyVersions={strategyVersions}
      setups={setups}
      defaultForwardTestId={activeTests.length === 1 ? activeTests[0].id : undefined}
      defaultDate={getTodayInTimezone(settings.preferredTimezone)}
      defaultEntryTime={getCurrentTimeInTimezone(settings.preferredTimezone)}
      defaultAccountType={settings.defaultAccountType}
      defaultRiskPercent={settings.defaultRiskPercent}
      symbolSuggestions={recentSymbols}
    />
  );
}
