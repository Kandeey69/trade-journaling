import { cx } from "@/lib/utils/format";

const toneByStatus: Record<string, string> = {
  active: "border-emerald-400/20 bg-emerald-400/10 text-emerald-200",
  planned: "border-cyan-400/20 bg-cyan-400/10 text-cyan-200",
  paused: "border-amber-400/20 bg-amber-400/10 text-amber-200",
  completed: "border-slate-300/20 bg-slate-300/10 text-slate-200",
  abandoned: "border-red-400/20 bg-red-400/10 text-red-200",
  archived: "border-slate-500/20 bg-slate-500/10 text-slate-400",
  researching: "border-violet-300/20 bg-violet-300/10 text-violet-200"
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cx(
        "inline-flex items-center rounded border px-2 py-1 text-xs font-medium capitalize",
        toneByStatus[status] ?? "border-white/10 bg-white/5 text-slate-300"
      )}
    >
      {status.replaceAll("_", " ")}
    </span>
  );
}
