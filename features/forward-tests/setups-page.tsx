import { ListChecks, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { SectionCard } from "@/components/ui/section-card";
import { createSetupAction } from "@/lib/actions/domain-actions";
import type { Setup, Strategy } from "@/types/domain";

export function SetupsPage({
  setups,
  strategies
}: {
  setups: Setup[];
  strategies: Strategy[];
}) {
  return (
    <>
      <PageHeader
        title="Setups"
        description="Reusable setup definitions and checklists that can be attached to strategy versions and trade entries."
      />
      <div className="grid grid-cols-[1fr_390px] gap-4">
        <div className="grid grid-cols-2 gap-4">
        {setups.length ? setups.map((setup) => {
          const strategy = strategies.find((item) => item.id === setup.strategyId);
          return (
            <SectionCard key={setup.id}>
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-md bg-cyan-300/10 text-cyan-200">
                  <ListChecks className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="font-semibold text-slate-50">{setup.name}</h2>
                  <p className="text-xs text-slate-500">{strategy?.name}</p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-6 text-slate-400">{setup.description}</p>
              <div className="mt-4 space-y-2">
                {setup.checklist.map((item) => (
                  <div key={item} className="rounded-md border border-white/8 bg-white/[0.03] px-3 py-2 text-xs text-slate-300">
                    {item}
                  </div>
                ))}
              </div>
            </SectionCard>
          );
        }) : (
          <SectionCard>
            <div className="py-12 text-center text-sm text-slate-500">No setups yet.</div>
          </SectionCard>
        )}
        </div>
        <SectionCard title="Create Setup">
          <form action={createSetupAction} className="space-y-3">
            <label className="block">
              <span className="text-xs text-slate-500">Strategy</span>
              <select name="strategyId" className="mt-1 h-10 w-full rounded-md border border-white/8 bg-surface-950 px-3 text-sm text-slate-200 outline-none">
                {strategies.map((strategy) => (
                  <option key={strategy.id} value={strategy.id}>{strategy.name}</option>
                ))}
              </select>
            </label>
            <Field name="name" label="Name" required />
            <Textarea name="description" label="Description" rows={3} />
            <Textarea name="checklist" label="Checklist" rows={6} placeholder="One rule per line" />
            <Button type="submit" variant="primary" className="w-full"><Plus className="h-4 w-4" /> Create Setup</Button>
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
      <input {...props} className="mt-1 h-10 w-full rounded-md border border-white/8 bg-surface-950 px-3 text-sm text-slate-200 outline-none" />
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
      <textarea {...props} className="mt-1 w-full resize-none rounded-md border border-white/8 bg-surface-950 px-3 py-2 text-sm text-slate-200 outline-none" />
    </label>
  );
}
