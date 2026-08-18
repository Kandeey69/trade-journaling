import { MetricCard } from "@/components/ui/metric-card";
import { PageHeader } from "@/components/ui/page-header";
import { SectionCard } from "@/components/ui/section-card";
import { calculatePerformanceStats, calculateRuleAdherence, getExecutedTrades } from "@/lib/analytics/performance";
import { formatPercent, formatR } from "@/lib/utils/format";
import type { Trade } from "@/types/domain";

export function ExecutionPage({ trades }: { trades: Trade[] }) {
  const followed = getExecutedTrades(trades).filter((trade) => calculateRuleAdherence(trade) >= 100);
  const violated = getExecutedTrades(trades).filter((trade) => calculateRuleAdherence(trade) < 100);
  const followedStats = calculatePerformanceStats(followed);
  const violatedStats = calculatePerformanceStats(violated);
  const rules = Array.from(new Set(trades.flatMap((trade) => trade.ruleChecks.map((rule) => rule.label))));

  return (
    <>
      <PageHeader title="Execution Analytics" description="Separate disciplined execution from rule-violating trades and inspect individual rule impact." />
      <div className="grid grid-cols-2 gap-4">
        <SectionCard title="Fully Followed Trades">
          <div className="grid grid-cols-4 gap-3">
            <MetricCard label="Trades" value={String(followedStats.tradeCount)} />
            <MetricCard label="Win Rate" value={formatPercent(followedStats.winRate)} />
            <MetricCard label="Expectancy" value={formatR(followedStats.expectancy, { signed: true })} tone="positive" />
            <MetricCard label="Total R" value={formatR(followedStats.totalR, { signed: true })} tone="positive" />
          </div>
        </SectionCard>
        <SectionCard title="Rule-Violating Trades">
          <div className="grid grid-cols-4 gap-3">
            <MetricCard label="Trades" value={String(violatedStats.tradeCount)} />
            <MetricCard label="Win Rate" value={formatPercent(violatedStats.winRate)} />
            <MetricCard label="Expectancy" value={formatR(violatedStats.expectancy, { signed: true })} tone={violatedStats.expectancy >= 0 ? "positive" : "negative"} />
            <MetricCard label="Total R" value={formatR(violatedStats.totalR, { signed: true })} tone={violatedStats.totalR >= 0 ? "positive" : "negative"} />
          </div>
        </SectionCard>
      </div>
      <SectionCard title="Individual Rule Impact" description="The schema stores rule state per trade, so this becomes queryable once connected to Supabase">
        <div className="grid grid-cols-5 gap-3">
          {rules.map((rule) => (
            <div key={rule} className="rounded-md border border-white/8 bg-white/[0.03] p-3">
              <div className="text-sm text-slate-200">{rule}</div>
              <div className="mt-3 text-xs text-slate-500">Ready for respected vs violated comparison</div>
            </div>
          ))}
        </div>
      </SectionCard>
    </>
  );
}
