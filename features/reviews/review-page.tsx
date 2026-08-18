import { CalendarCheck, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { SectionCard } from "@/components/ui/section-card";
import { calculatePerformanceStats } from "@/lib/analytics/performance";
import { formatDate, formatPercent, formatR } from "@/lib/utils/format";
import type { Review, Trade } from "@/types/domain";

export function ReviewPage({
  type,
  reviews,
  trades
}: {
  type: Review["type"];
  reviews: Review[];
  trades: Trade[];
}) {
  const title = `${type[0].toUpperCase()}${type.slice(1)} Reviews`;
  const matchingReviews = reviews.filter((review) => review.type === type);
  const stats = calculatePerformanceStats(trades);

  return (
    <>
      <PageHeader
        title={title}
        description="Review forms connect trading outcomes with execution quality, lessons, and next-session focus."
        actions={<Button variant="primary"><Plus className="h-4 w-4" /> New Review</Button>}
      />
      <div className="grid grid-cols-[0.85fr_1.15fr] gap-4">
        <SectionCard title="Current Period Snapshot">
          <div className="grid grid-cols-2 gap-3">
            <Snapshot label="Trades" value={String(stats.tradeCount)} />
            <Snapshot label="Total R" value={formatR(stats.totalR, { signed: true })} />
            <Snapshot label="Win Rate" value={formatPercent(stats.winRate)} />
            <Snapshot label="Rules" value={formatPercent(stats.ruleAdherence)} />
          </div>
        </SectionCard>
        <SectionCard title="Recent Reviews">
          <div className="space-y-3">
            {matchingReviews.length ? (
              matchingReviews.map((review) => (
                <div key={review.id} className="rounded-md border border-white/8 bg-white/[0.03] p-3">
                  <div className="flex items-center gap-2 text-sm font-medium text-slate-100">
                    <CalendarCheck className="h-4 w-4 text-cyan-200" />
                    {formatDate(review.periodStart)} to {formatDate(review.periodEnd)}
                  </div>
                  <p className="mt-2 text-sm leading-6 text-slate-400">
                    {review.whatWentWell ?? review.lessons ?? review.focusNextPeriod ?? "Review recorded."}
                  </p>
                </div>
              ))
            ) : (
              <div className="rounded-md border border-dashed border-white/12 p-6 text-center text-sm text-slate-500">
                No {type} review yet.
              </div>
            )}
          </div>
        </SectionCard>
      </div>
    </>
  );
}

function Snapshot({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-white/8 bg-white/[0.03] p-3">
      <div className="text-xs text-slate-500">{label}</div>
      <div className="mt-2 font-mono text-xl text-slate-100">{value}</div>
    </div>
  );
}
