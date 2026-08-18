import { notFound } from "next/navigation";
import { MetricCard } from "@/components/ui/metric-card";
import { PageHeader } from "@/components/ui/page-header";
import { ProgressBar } from "@/components/ui/progress-bar";
import { SectionCard } from "@/components/ui/section-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { CumulativeRChart } from "@/features/dashboard/cumulative-r-chart";
import { TradeTable } from "@/features/trades/trade-table";
import { calculateCumulativeR, calculatePerformanceStats, getExecutedTrades, groupPerformanceBy } from "@/lib/analytics/performance";
import { formatDate, formatPercent, formatR } from "@/lib/utils/format";
import type { ForwardTest, Setup, Strategy, StrategyVersion, Trade } from "@/types/domain";

export function ForwardTestDetail({
  test,
  trades,
  strategies,
  strategyVersions,
  setups
}: {
  test: ForwardTest | null;
  trades: Trade[];
  strategies: Strategy[];
  strategyVersions: StrategyVersion[];
  setups: Setup[];
}) {
  if (!test) {
    notFound();
  }

  const testTrades = trades.filter((trade) => trade.forwardTestId === test.id);
  const stats = calculatePerformanceStats(testTrades);
  const executed = getExecutedTrades(testTrades);
  const strategy = strategies.find((item) => item.id === test.strategyId);
  const version = strategyVersions.find((item) => item.id === test.strategyVersionId);
  const progress = (executed.length / test.targetTradeCount) * 100;
  const setupBreakdown = groupPerformanceBy(testTrades, (trade) => setups.find((setup) => setup.id === trade.setupId)?.name);

  return (
    <>
      <PageHeader
        title={test.name}
        description={`${strategy?.name} / ${version?.versionName} / started ${formatDate(test.startDate)} / target ${test.targetTradeCount} trades`}
        actions={<StatusBadge status={test.status} />}
      />
      <SectionCard>
        <ProgressBar value={progress} label={`${executed.length} of ${test.targetTradeCount} trades completed`} />
      </SectionCard>
      <div className="mt-4 grid grid-cols-5 gap-4">
        <MetricCard label="Total R" value={formatR(stats.totalR, { signed: true })} tone={stats.totalR >= 0 ? "positive" : "negative"} />
        <MetricCard label="Expectancy" value={formatR(stats.expectancy, { signed: true })} tone={stats.expectancy >= 0 ? "positive" : "negative"} />
        <MetricCard label="Win Rate" value={formatPercent(stats.winRate)} />
        <MetricCard label="Rules" value={formatPercent(stats.ruleAdherence)} />
        <MetricCard label="Drawdown" value={formatR(stats.maxDrawdownR)} tone="negative" />
      </div>
      <div className="mt-4 grid grid-cols-[1.1fr_0.9fr] gap-4">
        <SectionCard title="Cumulative R">
          <CumulativeRChart data={calculateCumulativeR(testTrades)} />
        </SectionCard>
        <SectionCard title="Setup Breakdown">
          <div className="space-y-3">
            {setupBreakdown.map((item) => (
              <div key={item.key} className="flex items-center justify-between rounded-md border border-white/8 bg-white/[0.03] px-3 py-2">
                <span className="text-sm text-slate-300">{item.key}</span>
                <span className="font-mono text-sm text-cyan-200">{formatR(item.totalR, { signed: true })}</span>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
      <div className="mt-4">
        <TradeTable trades={testTrades} strategies={strategies} setups={setups} forwardTests={[test]} />
      </div>
    </>
  );
}
