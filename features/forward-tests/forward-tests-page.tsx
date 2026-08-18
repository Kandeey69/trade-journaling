import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MetricCard } from "@/components/ui/metric-card";
import { PageHeader } from "@/components/ui/page-header";
import { ProgressBar } from "@/components/ui/progress-bar";
import { SectionCard } from "@/components/ui/section-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { createForwardTestAction } from "@/lib/actions/domain-actions";
import { calculatePerformanceStats, getExecutedTrades } from "@/lib/analytics/performance";
import { formatDate, formatPercent, formatR } from "@/lib/utils/format";
import type { ForwardTest, Strategy, StrategyVersion, Trade } from "@/types/domain";

export function ForwardTestsPage({
  forwardTests,
  strategies,
  strategyVersions,
  trades
}: {
  forwardTests: ForwardTest[];
  strategies: Strategy[];
  strategyVersions: StrategyVersion[];
  trades: Trade[];
}) {
  return (
    <>
      <PageHeader
        title="Active Forward Tests"
        description="Structured campaigns that measure whether a strategy version is currently worth progressing."
      />

      <div className="grid grid-cols-[1fr_390px] gap-4">
        <div className="space-y-4">
        {forwardTests.length ? forwardTests.map((test) => {
          const testTrades = trades.filter((trade) => trade.forwardTestId === test.id);
          const executed = getExecutedTrades(testTrades);
          const stats = calculatePerformanceStats(testTrades);
          const strategy = strategies.find((item) => item.id === test.strategyId);
          const version = strategyVersions.find((item) => item.id === test.strategyVersionId);
          const progress = (executed.length / test.targetTradeCount) * 100;

          return (
            <SectionCard key={test.id}>
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-3">
                    <Link href={`/forward-tests/${test.id}`} className="text-xl font-semibold text-slate-50 hover:text-cyan-200">
                      {test.name}
                    </Link>
                    <StatusBadge status={test.status} />
                  </div>
                  <p className="mt-2 text-sm text-slate-400">
                    {strategy?.name} / {version?.versionName} / {test.accountType}
                  </p>
                </div>
                <div className="text-right text-sm text-slate-500">Started {formatDate(test.startDate)}</div>
              </div>

              <div className="mt-5 grid grid-cols-5 gap-3">
                <MetricCard label="Progress" value={`${executed.length}/${test.targetTradeCount}`} detail={`${Math.round(progress)}% complete`} />
                <MetricCard label="Total R" value={formatR(stats.totalR, { signed: true })} tone={stats.totalR >= 0 ? "positive" : "negative"} />
                <MetricCard label="Expectancy" value={formatR(stats.expectancy, { signed: true })} tone={stats.expectancy >= 0 ? "positive" : "negative"} />
                <MetricCard label="Win Rate" value={formatPercent(stats.winRate)} />
                <MetricCard label="Rules" value={formatPercent(stats.ruleAdherence)} />
              </div>

              <div className="mt-5">
                <ProgressBar value={progress} label={test.notes} />
              </div>
            </SectionCard>
          );
        }) : (
          <SectionCard>
            <div className="py-12 text-center">
              <p className="text-sm text-slate-400">No forward tests yet.</p>
              <p className="mt-1 text-xs text-slate-600">Create a strategy version first, then start a campaign.</p>
            </div>
          </SectionCard>
        )}
        </div>

        <SectionCard title="Start Forward Test">
          <form action={createForwardTestAction} className="space-y-3">
            <Field name="name" label="Name" placeholder="NQ NY Open v1.0" required />
            <Select name="strategyId" label="Strategy" options={strategies.map((strategy) => [strategy.id, strategy.name])} />
            <Select
              name="strategyVersionId"
              label="Strategy Version"
              options={strategyVersions.map((version) => {
                const strategy = strategies.find((item) => item.id === version.strategyId);
                return [version.id, `${strategy?.name ?? "Strategy"} / ${version.versionName}`];
              })}
            />
            <div className="grid grid-cols-2 gap-3">
              <Field name="startDate" label="Start Date" type="date" required />
              <Field name="targetTradeCount" label="Target Trades" type="number" min={1} defaultValue={50} required />
              <Select
                name="accountType"
                label="Account Type"
                options={[
                  ["simulation", "Simulation"],
                  ["funded-demo", "Funded Demo"],
                  ["live", "Live"]
                ]}
              />
              <Field name="defaultRiskPercent" label="Default Risk %" type="number" min={0} step="0.01" defaultValue={0.5} />
              <Select
                name="status"
                label="Status"
                options={[
                  ["planned", "Planned"],
                  ["active", "Active"],
                  ["paused", "Paused"],
                  ["completed", "Completed"],
                  ["abandoned", "Abandoned"]
                ]}
              />
            </div>
            <Textarea name="notes" label="Notes" rows={4} />
            <Button type="submit" variant="primary" className="w-full"><Plus className="h-4 w-4" /> Create Test</Button>
          </form>
        </SectionCard>
      </div>
    </>
  );
}

function Field({
  label,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="block">
      <span className="text-xs text-slate-500">{label}</span>
      <input
        {...props}
        className="mt-1 h-10 w-full rounded-md border border-white/8 bg-surface-950 px-3 text-sm text-slate-200 outline-none focus:border-cyan-300/40"
      />
    </label>
  );
}

function Textarea({
  label,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) {
  return (
    <label className="block">
      <span className="text-xs text-slate-500">{label}</span>
      <textarea
        {...props}
        className="mt-1 w-full resize-none rounded-md border border-white/8 bg-surface-950 px-3 py-2 text-sm text-slate-200 outline-none focus:border-cyan-300/40"
      />
    </label>
  );
}

function Select({
  label,
  options,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  options: Array<[string, string]>;
}) {
  return (
    <label className="block">
      <span className="text-xs text-slate-500">{label}</span>
      <select
        {...props}
        className="mt-1 h-10 w-full rounded-md border border-white/8 bg-surface-950 px-3 text-sm text-slate-200 outline-none focus:border-cyan-300/40"
      >
        <option value="">Select</option>
        {options.map(([value, labelText]) => (
          <option key={value} value={value}>
            {labelText}
          </option>
        ))}
      </select>
    </label>
  );
}
