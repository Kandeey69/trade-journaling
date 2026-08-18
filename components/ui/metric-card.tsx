import type { ReactNode } from "react";
import { cx } from "@/lib/utils/format";

export function MetricCard({
  label,
  value,
  detail,
  tone = "neutral",
  icon
}: {
  label: string;
  value: string;
  detail?: string;
  tone?: "neutral" | "positive" | "negative" | "warning";
  icon?: ReactNode;
}) {
  return (
    <div className="rounded-lg border border-white/8 bg-surface-900 p-4">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-medium uppercase tracking-[0.12em] text-slate-500">{label}</span>
        {icon ? <span className="text-slate-500">{icon}</span> : null}
      </div>
      <div
        className={cx(
          "mt-3 font-mono text-2xl font-semibold",
          tone === "positive" && "text-accent-green",
          tone === "negative" && "text-accent-red",
          tone === "warning" && "text-accent-amber",
          tone === "neutral" && "text-slate-50"
        )}
      >
        {value}
      </div>
      {detail ? <p className="mt-2 text-xs text-slate-500">{detail}</p> : null}
    </div>
  );
}
