import { DashboardView } from "@/features/dashboard/dashboard-view";
import { getDashboardData } from "@/lib/data/dashboard";

export default async function DashboardPage() {
  const data = await getDashboardData();
  return (
    <DashboardView
      activeTest={data.selectedTest}
      trades={data.trades}
      strategies={data.strategies}
      strategyVersions={data.strategyVersions}
      setups={data.setups}
    />
  );
}
