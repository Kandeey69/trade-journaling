import { MetricCard } from "@/components/ui/metric-card";
import { PageHeader } from "@/components/ui/page-header";
import { SectionCard } from "@/components/ui/section-card";
import { SimpleBarChart } from "@/features/analytics/analytics-charts";
import { CumulativeRChart } from "@/features/dashboard/cumulative-r-chart";
import { calculateCumulativeR, calculatePerformanceStats, groupPerformanceBy } from "@/lib/analytics/performance";
import { formatPercent, formatR } from "@/lib/utils/format";
import type { Setup, StrategyVersion, Trade } from "@/types/domain";

export function PerformancePage({
  trades,
  setups,
  strategyVersions
}: {
  trades: Trade[];
  setups: Setup[];
  strategyVersions: StrategyVersion[];
}) {
  const stats = calculatePerformanceStats(trades);
  const byWeekday = groupPerformanceBy(trades, (trade) => trade.dayOfWeek);
  const bySetup = groupPerformanceBy(trades, (trade) => setups.find((setup) => setup.id === trade.setupId)?.name);

  return (
    <>
      <PageHeader
        title="Performance Analytics"
        description="R-multiple analytics with filters planned around strategy, version, setup, instrument, direction, session, grade, adherence, and day of week."
      />
      <div className="grid grid-cols-6 gap-4">
        <MetricCard label="Trades" value={String(stats.tradeCount)} />
        <MetricCard label="Win Rate" value={formatPercent(stats.winRate)} />
        <MetricCard label="Total R" value={formatR(stats.totalR, { signed: true })} tone={stats.totalR >= 0 ? "positive" : "negative"} />
        <MetricCard label="Expectancy" value={formatR(stats.expectancy, { signed: true })} tone={stats.expectancy >= 0 ? "positive" : "negative"} />
        <MetricCard label="Avg Winner" value={formatR(stats.averageWinner, { signed: true })} />
        <MetricCard label="Avg Loser" value={formatR(stats.averageLoser)} />
      </div>
      <div className="mt-4 grid grid-cols-[1.15fr_0.85fr] gap-4">
        <SectionCard title="Cumulative R Curve">
          <CumulativeRChart data={calculateCumulativeR(trades)} />
        </SectionCard>
        <SectionCard title="Performance by Weekday">
          <SimpleBarChart data={byWeekday} />
        </SectionCard>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-4">
        <SectionCard title="Performance by Setup">
          <SimpleBarChart data={bySetup} />
        </SectionCard>
        <SectionCard title="Strategy Version View">
          <SimpleBarChart
            data={groupPerformanceBy(trades, (trade) => strategyVersions.find((version) => version.id === trade.strategyVersionId)?.versionName)}
          />
        </SectionCard>
      </div>
    </>
  );
}
