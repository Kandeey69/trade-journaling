import { StrategiesPage } from "@/features/strategies/strategies-page";
import { getSetups } from "@/lib/data/setups";
import { getStrategies } from "@/lib/data/strategies";
import { getStrategyVersions } from "@/lib/data/strategy-versions";

export default async function StrategiesRoute() {
  const [strategies, strategyVersions, setups] = await Promise.all([
    getStrategies(),
    getStrategyVersions(),
    getSetups()
  ]);

  return <StrategiesPage strategies={strategies} strategyVersions={strategyVersions} setups={setups} />;
}
