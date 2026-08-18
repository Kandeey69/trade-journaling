import Link from "next/link";
import type { Route } from "next";
import { notFound } from "next/navigation";
import { Edit3 } from "lucide-react";
import { MetricCard } from "@/components/ui/metric-card";
import { PageHeader } from "@/components/ui/page-header";
import { SectionCard } from "@/components/ui/section-card";
import { ScreenshotManager } from "@/features/trades/screenshot-manager";
import { calculateRuleAdherence } from "@/lib/analytics/performance";
import { formatDate, formatPercent, formatR } from "@/lib/utils/format";
import type { Setup, Strategy, StrategyVersion, Trade } from "@/types/domain";

export function TradeDetail({
  trade,
  strategies,
  strategyVersions,
  setups,
  previousTradeId,
  nextTradeId
}: {
  trade: Trade | null;
  strategies: Strategy[];
  strategyVersions: StrategyVersion[];
  setups: Setup[];
  previousTradeId?: string;
  nextTradeId?: string;
}) {
  if (!trade) {
    notFound();
  }

  const strategy = strategies.find((item) => item.id === trade.strategyId);
  const version = strategyVersions.find((item) => item.id === trade.strategyVersionId);
  const setup = setups.find((item) => item.id === trade.setupId);

  return (
    <>
      <PageHeader
        title={`${trade.symbol} ${trade.direction?.toUpperCase() ?? trade.entryType.replaceAll("_", " ").toUpperCase()} ${typeof trade.realizedR === "number" ? formatR(trade.realizedR, { signed: true }) : ""}`}
        description={`${formatDate(trade.date)} ${trade.entryTime ?? ""} / ${strategy?.name ?? "No strategy"} / ${version?.versionName ?? "No version"} / ${setup?.name ?? "No setup"}`}
        actions={
          <div className="flex items-center gap-2">
            {previousTradeId ? (
              <Link href={`/trades/${previousTradeId}` as Route} className="inline-flex h-9 items-center rounded-md border border-white/10 bg-white/5 px-3 text-sm text-slate-300">
                Previous
              </Link>
            ) : null}
            {nextTradeId ? (
              <Link href={`/trades/${nextTradeId}` as Route} className="inline-flex h-9 items-center rounded-md border border-white/10 bg-white/5 px-3 text-sm text-slate-300">
                Next
              </Link>
            ) : null}
            <Link href={`/trades/${trade.id}/edit` as Route} className="inline-flex h-9 items-center gap-2 rounded-md border border-white/10 bg-white/5 px-3 text-sm font-medium text-slate-100 hover:bg-white/8">
              <Edit3 className="h-4 w-4" />
              Edit
            </Link>
          </div>
        }
      />

      <div className="grid grid-cols-5 gap-4">
        <MetricCard label="Result" value={typeof trade.realizedR === "number" ? formatR(trade.realizedR, { signed: true }) : "Observation"} tone={(trade.realizedR ?? 0) >= 0 ? "positive" : "negative"} />
        <MetricCard label="Rules" value={formatPercent(calculateRuleAdherence(trade))} />
        <MetricCard label="Grade" value={trade.setupGrade ?? "-"} />
        <MetricCard label="Planned R:R" value={trade.plannedRr ? `${trade.plannedRr}:1` : "-"} />
        <MetricCard label="Session" value={trade.session ?? "-"} />
      </div>

      <div className="mt-4 grid grid-cols-[1fr_380px] gap-4">
        <div className="space-y-4">
          <SectionCard title="Execution">
            <div className="grid grid-cols-5 gap-4">
              <Info label="Entry" value={trade.entryPrice?.toString() ?? "-"} />
              <Info label="Stop" value={trade.stopPrice?.toString() ?? "-"} />
              <Info label="Target" value={trade.initialTargetPrice?.toString() ?? "-"} />
              <Info label="Exit" value={trade.exitPrice?.toString() ?? "-"} />
              <Info label="Size" value={trade.positionSize?.toString() ?? "-"} />
            </div>
          </SectionCard>

          <SectionCard title="Notes and Lessons">
            <div className="grid grid-cols-2 gap-4">
              <TextBlock label="Thesis" value={trade.thesis} />
              <TextBlock label="Execution Notes" value={trade.executionNotes} />
              <TextBlock label="Mistake" value={trade.mistake} />
              <TextBlock label="Lesson Learned" value={trade.lessonLearned} />
              <TextBlock label="Post-Trade Review" value={trade.postTradeReview} className="col-span-2" />
            </div>
          </SectionCard>

          <SectionCard title="Screenshots">
            <ScreenshotManager tradeId={trade.id} screenshots={trade.screenshots} />
          </SectionCard>
        </div>

        <div className="space-y-4">
          <SectionCard title="Rule Checklist">
            <div className="space-y-2">
              {trade.ruleChecks.map((rule) => (
                <div key={rule.id} className="flex items-center justify-between rounded-md border border-white/8 bg-white/[0.03] px-3 py-2">
                  <span className="text-sm text-slate-300">{rule.label}</span>
                  <span className={`text-xs capitalize ${rule.state === "followed" ? "text-accent-green" : rule.state === "violated" ? "text-accent-red" : "text-slate-500"}`}>
                    {rule.state.replace("_", " ")}
                  </span>
                </div>
              ))}
            </div>
          </SectionCard>

          <SectionCard title="Psychology">
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(trade.psychology).map(([key, value]) => (
                <div key={key} className="rounded-md border border-white/8 bg-white/[0.03] px-3 py-2">
                  <div className="text-xs capitalize text-slate-500">{key.replace(/([A-Z])/g, " $1")}</div>
                  <div className="mt-1 text-sm text-slate-200">{String(value)}</div>
                </div>
              ))}
            </div>
          </SectionCard>
        </div>
      </div>
    </>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs text-slate-500">{label}</div>
      <div className="mt-1 font-mono text-sm text-slate-200">{value}</div>
    </div>
  );
}

function TextBlock({ label, value, className }: { label: string; value?: string; className?: string }) {
  return (
    <div className={className}>
      <div className="text-xs font-medium uppercase tracking-[0.12em] text-slate-500">{label}</div>
      <p className="mt-2 min-h-16 rounded-md border border-white/8 bg-white/[0.03] p-3 text-sm leading-6 text-slate-300">
        {value ?? "Not recorded"}
      </p>
    </div>
  );
}
