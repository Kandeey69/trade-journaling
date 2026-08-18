import { PageHeader } from "@/components/ui/page-header";
import { SectionCard } from "@/components/ui/section-card";
import { SimpleBarChart } from "@/features/analytics/analytics-charts";
import { groupPerformanceBy } from "@/lib/analytics/performance";
import type { Setup, Trade } from "@/types/domain";

export function SegmentPage({
  title,
  description,
  segment,
  trades,
  setups
}: {
  title: string;
  description: string;
  segment: "setups" | "psychology";
  trades: Trade[];
  setups: Setup[];
}) {
  const data =
    segment === "setups"
      ? groupPerformanceBy(trades, (trade) => setups.find((setup) => setup.id === trade.setupId)?.name)
      : groupPerformanceBy(trades, (trade) => {
          if (trade.psychology.calm) return "Calm";
          if (trade.psychology.fomo) return "FOMO";
          if (trade.psychology.hesitation) return "Hesitant";
          if (trade.psychology.fear) return "Fear";
          return trade.psychology.emotionalState;
        });

  return (
    <>
      <PageHeader title={title} description={description} />
      <SectionCard title="Segment Performance" description="Initial foundation view using R-multiple totals and expectancy-ready groupings">
        <SimpleBarChart data={data} />
      </SectionCard>
      <div className="mt-4 grid grid-cols-4 gap-3">
        {data.map((item) => (
          <div key={item.key} className="rounded-lg border border-white/8 bg-surface-900 p-4">
            <div className="text-sm font-medium text-slate-100">{item.key}</div>
            <div className="mt-3 font-mono text-xl text-cyan-200">{item.tradeCount} trades</div>
            <div className="mt-2 text-xs text-slate-500">Expectancy {item.expectancy.toFixed(2)}R</div>
          </div>
        ))}
      </div>
    </>
  );
}
