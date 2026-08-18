import { BookOpen, GitBranch, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { SectionCard } from "@/components/ui/section-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { createSetupAction, createStrategyAction, createStrategyVersionAction, updateStrategyAction } from "@/lib/actions/domain-actions";
import { formatDate } from "@/lib/utils/format";
import type { Setup, Strategy, StrategyVersion } from "@/types/domain";

export function StrategiesPage({
  strategies,
  strategyVersions,
  setups
}: {
  strategies: Strategy[];
  strategyVersions: StrategyVersion[];
  setups: Setup[];
}) {
  return (
    <>
      <PageHeader
        title="Strategies"
        description="Define models, preserve historical rule snapshots, and keep each forward-test trade tied to the exact version used."
      />

      <div className="grid grid-cols-[1fr_390px] gap-4">
        <div className="space-y-4">
          {strategies.length ? strategies.map((strategy) => {
          const versions = strategyVersions.filter((version) => version.strategyId === strategy.id);
          const strategySetups = setups.filter((setup) => setup.strategyId === strategy.id);

          return (
            <SectionCard key={strategy.id}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3">
                    <BookOpen className="h-5 w-5 text-cyan-200" />
                    <h2 className="text-lg font-semibold text-slate-50">{strategy.name}</h2>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-slate-400">{strategy.description}</p>
                </div>
                <StatusBadge status={strategy.status} />
              </div>

              <div className="mt-4 grid grid-cols-3 gap-3 border-y border-white/8 py-4">
                <Info label="Instrument" value={strategy.instrument} />
                <Info label="Timeframe" value={strategy.timeframe} />
                <Info label="Session" value={strategy.tradingSession} />
              </div>

              <div className="mt-4 grid grid-cols-2 gap-4">
                <div>
                  <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                    <GitBranch className="h-3.5 w-3.5" />
                    Versions
                  </div>
                  <div className="space-y-2">
                    {versions.map((version) => (
                      <div key={version.id} className="rounded-md border border-white/8 bg-white/[0.03] px-3 py-2">
                        <div className="font-mono text-sm text-slate-100">{version.versionName}</div>
                        <div className="mt-1 text-xs text-slate-500">{formatDate(version.createdAt.slice(0, 10))}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">Setups</div>
                  <div className="space-y-2">
                    {strategySetups.map((setup) => (
                      <div key={setup.id} className="rounded-md border border-white/8 bg-white/[0.03] px-3 py-2 text-sm text-slate-300">
                        {setup.name}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <details className="mt-4 rounded-md border border-white/8 bg-white/[0.02] p-3">
                <summary className="cursor-pointer text-sm font-medium text-slate-300">Edit strategy rules</summary>
                <StrategyForm action={updateStrategyAction} strategy={strategy} />
              </details>
            </SectionCard>
          );
        }) : (
          <SectionCard>
            <div className="py-12 text-center">
              <p className="text-sm text-slate-400">No strategies yet.</p>
              <p className="mt-1 text-xs text-slate-600">Create one to start versioned forward testing.</p>
            </div>
          </SectionCard>
        )}
        </div>

        <div className="space-y-4">
          <SectionCard title="Create Strategy">
            <StrategyForm action={createStrategyAction} />
          </SectionCard>
          <SectionCard title="Create Version" description="Snapshots the current strategy rules; historical versions are never overwritten.">
            <form action={createStrategyVersionAction} className="space-y-3">
              <Select name="strategyId" label="Strategy" options={strategies.map((strategy) => [strategy.id, strategy.name])} />
              <Field name="versionName" label="Version Name" placeholder="v1.0" required />
              <Textarea name="notes" label="Notes" rows={3} />
              <Button type="submit" variant="primary" className="w-full"><GitBranch className="h-4 w-4" /> Create Version</Button>
            </form>
          </SectionCard>
          <SectionCard title="Create Setup">
            <form action={createSetupAction} className="space-y-3">
              <Select name="strategyId" label="Strategy" options={strategies.map((strategy) => [strategy.id, strategy.name])} />
              <Field name="name" label="Setup Name" required />
              <Textarea name="description" label="Description" rows={3} />
              <Textarea name="checklist" label="Checklist Rules" placeholder="One rule per line" rows={5} />
              <Button type="submit" variant="primary" className="w-full"><Plus className="h-4 w-4" /> Create Setup</Button>
            </form>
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
      <div className="mt-1 text-sm text-slate-200">{value}</div>
    </div>
  );
}

function StrategyForm({
  action,
  strategy
}: {
  action: (formData: FormData) => Promise<void>;
  strategy?: Strategy;
}) {
  return (
    <form action={action} className="mt-3 space-y-3">
      {strategy ? <input type="hidden" name="strategyId" value={strategy.id} /> : null}
      <div className="grid grid-cols-2 gap-3">
        <Field name="name" label="Name" defaultValue={strategy?.name} required />
        <Select
          name="status"
          label="Status"
          defaultValue={strategy?.status ?? "researching"}
          options={[
            ["researching", "Researching"],
            ["active", "Active"],
            ["archived", "Archived"]
          ]}
        />
        <Field name="market" label="Market" defaultValue={strategy?.market} required />
        <Field name="instrument" label="Instrument" defaultValue={strategy?.instrument} required />
        <Field name="timeframe" label="Timeframe" defaultValue={strategy?.timeframe} required />
        <Field name="tradingSession" label="Trading Session" defaultValue={strategy?.tradingSession} required />
      </div>
      <Textarea name="description" label="Description" defaultValue={strategy?.description} rows={3} />
      <Textarea name="entryRules" label="Entry Rules" defaultValue={strategy?.rules.entryRules.join("\n")} rows={4} />
      <Textarea name="exitRules" label="Exit Rules" defaultValue={strategy?.rules.exitRules.join("\n")} rows={3} />
      <Textarea name="stopLossRules" label="Stop-Loss Rules" defaultValue={strategy?.rules.stopLossRules.join("\n")} rows={3} />
      <Textarea name="takeProfitRules" label="Take-Profit Rules" defaultValue={strategy?.rules.takeProfitRules.join("\n")} rows={3} />
      <Textarea name="riskRules" label="Risk Rules" defaultValue={strategy?.rules.riskRules.join("\n")} rows={3} />
      <Textarea name="filters" label="Filters" defaultValue={strategy?.rules.filters.join("\n")} rows={3} />
      <Textarea name="invalidationConditions" label="Invalidation Conditions" defaultValue={strategy?.rules.invalidationConditions.join("\n")} rows={3} />
      <Button type="submit" variant="primary" className="w-full"><Plus className="h-4 w-4" /> {strategy ? "Save Strategy" : "Create Strategy"}</Button>
    </form>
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
        {options.map(([value, labelText]) => (
          <option key={value} value={value}>
            {labelText}
          </option>
        ))}
      </select>
    </label>
  );
}
