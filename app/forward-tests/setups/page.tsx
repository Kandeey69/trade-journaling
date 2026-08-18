import { SetupsPage } from "@/features/forward-tests/setups-page";
import { getSetups } from "@/lib/data/setups";
import { getStrategies } from "@/lib/data/strategies";

export default async function SetupsRoute() {
  const [setups, strategies] = await Promise.all([getSetups(), getStrategies()]);
  return <SetupsPage setups={setups} strategies={strategies} />;
}
