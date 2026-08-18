import { PageHeader } from "@/components/ui/page-header";
import { formatR } from "@/lib/utils/format";
import type { Trade } from "@/types/domain";

export function CalendarPage({ trades }: { trades: Trade[] }) {
  const days = Array.from({ length: 31 }, (_, index) => {
    const day = String(index + 1).padStart(2, "0");
    const date = `2026-08-${day}`;
    const dayTrades = trades.filter((trade) => trade.date === date);
    const totalR = dayTrades.reduce((total, trade) => total + (trade.realizedR ?? 0), 0);
    return {
      date,
      day: index + 1,
      trades: dayTrades,
      totalR,
      hasReview: false
    };
  });

  return (
    <>
      <PageHeader title="Trading Calendar" description="Monthly performance by day with space for trades, missed setups, and daily reviews." />
      <div className="grid grid-cols-7 overflow-hidden rounded-lg border border-white/8 bg-surface-900">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
          <div key={day} className="border-b border-white/8 px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-600">
            {day}
          </div>
        ))}
        {days.map((day) => (
          <button
            type="button"
            key={day.date}
            className="min-h-28 border-b border-r border-white/8 bg-white/[0.02] p-3 text-left transition hover:bg-white/[0.05]"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-300">{day.day}</span>
              {day.hasReview ? <span className="h-2 w-2 rounded-full bg-cyan-300" /> : null}
            </div>
            <div className="mt-5 font-mono text-lg">
              {day.trades.length ? (
                <span className={day.totalR >= 0 ? "text-accent-green" : "text-accent-red"}>
                  {formatR(day.totalR, { signed: true })}
                </span>
              ) : (
                <span className="text-slate-600">No Trade</span>
              )}
            </div>
            {day.trades.length ? <div className="mt-1 text-xs text-slate-500">{day.trades.length} entries</div> : null}
          </button>
        ))}
      </div>
    </>
  );
}
