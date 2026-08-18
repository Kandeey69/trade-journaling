import Link from "next/link";
import type { Route } from "next";
import { ArrowUpRight, Sigma, Target, TrendingUp } from "lucide-react";
import { MetricCard } from "@/components/ui/metric-card";
import { PageHeader } from "@/components/ui/page-header";
import { ProgressBar } from "@/components/ui/progress-bar";
import { SectionCard } from "@/components/ui/section-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { calculateCumulativeR, calculatePerformanceStats, getExecutedTrades } from "@/lib/analytics/performance";
import { formatDate, formatPercent, formatR } from "@/lib/utils/format";
import { CumulativeRChart } from "@/features/dashboard/cumulative-r-chart";
import type { ForwardTest, Setup, Strategy, StrategyVersion, Trade } from "@/types/domain";

export function DashboardView({
  activeTest,
  strategies,
  strategyVersions,
  trades
}: {
  activeTest?: ForwardTest;
  strategies: Strategy[];
  strategyVersions: StrategyVersion[];
  setups: Setup[];
  trades: Trade[];
}) {
  const activeTrades = activeTest ? trades.filter((trade) => trade.forwardTestId === activeTest.id) : trades;
  const completedTrades = getExecutedTrades(activeTrades);
  const strategy = activeTest ? strategies.find((item) => item.id === activeTest.strategyId) : undefined;
  const version = activeTest ? strategyVersions.find((item) => item.id === activeTest.strategyVersionId) : undefined;
  const stats = calculatePerformanceStats(activeTrades);
  const progress = activeTest ? (completedTrades.length / activeTest.targetTradeCount) * 100 : 0;

  return (
    <>
      <PageHeader
        title="Forward Testing Dashboard"
        description="Track current campaign quality, R-multiple performance, rule discipline, and recent journal activity."
        actions={
          <Link
            href="/trades/new"
            className="inline-flex h-9 items-center gap-2 rounded-md bg-cyan-300 px-3 text-sm font-semibold text-surface-950 transition hover:bg-cyan-200"
          >
            New Trade
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        }
      />

      <div className="grid grid-cols-[1.35fr_0.85fr] gap-4">
        <SectionCard title="Active Forward Test" description="Current structured sample for strategy validation">
          {activeTest ? (
            <Link href={`/forward-tests/${activeTest.id}` as Route} className="block">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-3">
                    <h2 className="text-xl font-semibold text-slate-50">{activeTest.name}</h2>
                    <StatusBadge status={activeTest.status} />
                  </div>
                  <p className="mt-2 text-sm text-slate-400">
                    {strategy?.name} <span className="text-slate-600">/</span> {version?.versionName}
                  </p>
                </div>
                <div className="text-right font-mono">
                  <div className="text-2xl font-semibold text-slate-50">
                    {completedTrades.length} / {activeTest.targetTradeCount}
                  </div>
                  <div className="text-xs text-slate-500">{Math.round(progress)}% complete</div>
                </div>
              </div>
              <div className="mt-6">
                <ProgressBar value={progress} label={`Started ${formatDate(activeTest.startDate)} with ${activeTest.defaultRiskPercent}% default risk`} />
              </div>
              <div className="mt-4 grid grid-cols-4 gap-3">
                <MiniMetric label="Total R" value={formatR(stats.totalR, { signed: true })} />
                <MiniMetric label="Expectancy" value={formatR(stats.expectancy, { signed: true })} />
                <MiniMetric label="Win Rate" value={formatPercent(stats.winRate)} />
                <MiniMetric label="Rules" value={formatPercent(stats.ruleAdherence)} />
              </div>
              <div className="mt-4 space-y-2">
                {activeTrades.slice(0, 5).map((trade) => (
                  <div key={trade.id} className="flex items-center justify-between rounded border border-white/8 bg-white/[0.03] px-2 py-1.5 text-xs">
                    <span className="font-mono text-slate-300">{trade.symbol} {trade.direction ?? "obs"}</span>
                    <span className="font-mono text-slate-100">{typeof trade.realizedR === "number" ? formatR(trade.realizedR, { signed: true }) : "Obs"}</span>
                  </div>
                ))}
              </div>
            </Link>
          ) : (
            <div className="py-8 text-center">
              <p className="text-sm text-slate-400">No active forward test yet.</p>
              <Link href="/forward-tests/active" className="mt-3 inline-flex h-9 items-center rounded-md bg-cyan-300 px-3 text-sm font-semibold text-surface-950">
                Start Forward Test
              </Link>
            </div>
          )}
        </SectionCard>

        <SectionCard title="Research Verdict" description="Early sample health">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-white/8 pb-3">
              <span className="text-sm text-slate-400">Expectancy</span>
              <span className="font-mono text-lg text-accent-green">{formatR(stats.expectancy, { signed: true })}</span>
            </div>
            <div className="flex items-center justify-between border-b border-white/8 pb-3">
              <span className="text-sm text-slate-400">Rule adherence</span>
              <span className="font-mono text-lg text-slate-100">{formatPercent(stats.ruleAdherence)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">Max drawdown</span>
              <span className="font-mono text-lg text-accent-red">{formatR(stats.maxDrawdownR)}</span>
            </div>
          </div>
        </SectionCard>
      </div>

      <div className="mt-4 grid grid-cols-5 gap-4">
        <MetricCard label="Trades" value={String(stats.tradeCount)} detail={`${trades.filter((trade) => trade.entryType !== "trade_taken").length} observations logged`} icon={<Target className="h-4 w-4" />} />
        <MetricCard label="Win Rate" value={formatPercent(stats.winRate)} detail={`${stats.wins} wins / ${stats.losses} losses`} />
        <MetricCard label="Average R" value={formatR(stats.averageR, { signed: true })} tone={stats.averageR >= 0 ? "positive" : "negative"} detail="Per executed trade" icon={<Sigma className="h-4 w-4" />} />
        <MetricCard label="Profit Factor" value={stats.profitFactor.toFixed(2)} detail="Gross R wins / losses" />
        <MetricCard label="Total R" value={formatR(stats.totalR, { signed: true })} tone={stats.totalR >= 0 ? "positive" : "negative"} icon={<TrendingUp className="h-4 w-4" />} />
      </div>

      <div className="mt-4 grid grid-cols-[1.2fr_0.8fr] gap-4">
        <SectionCard title="Cumulative R Curve" description="R-multiple equity curve for the active test">
          <CumulativeRChart data={calculateCumulativeR(activeTrades)} />
        </SectionCard>

        <SectionCard title="Recent Activity" description="Trades, missed setups, and reviews">
          <div className="space-y-3">
            {trades.slice(-4).reverse().map((trade) => (
              <Link
                href={`/trades/${trade.id}`}
                key={trade.id}
                className="flex items-center justify-between rounded-md border border-white/8 bg-white/[0.03] px-3 py-2 transition hover:bg-white/[0.06]"
              >
                <div>
                  <div className="text-sm font-medium text-slate-200">
                    {trade.entryType === "trade_taken" ? `${trade.symbol} ${trade.direction}` : trade.entryType.replaceAll("_", " ")}
                  </div>
                  <div className="text-xs text-slate-500">{formatDate(trade.date)}</div>
                </div>
                <span className="font-mono text-sm text-slate-100">
                  {typeof trade.realizedR === "number" ? formatR(trade.realizedR, { signed: true }) : "Obs"}
                </span>
              </Link>
            ))}
          </div>
        </SectionCard>
      </div>
    </>
  );
}

function MiniMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-white/8 bg-white/[0.03] p-2">
      <div className="text-[10px] uppercase tracking-[0.12em] text-slate-600">{label}</div>
      <div className="mt-1 font-mono text-sm text-slate-100">{value}</div>
    </div>
  );
}
