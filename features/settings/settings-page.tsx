import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { SectionCard } from "@/components/ui/section-card";

export function SettingsPage() {
  return (
    <>
      <PageHeader
        title="Settings"
        description="Personal defaults that shape the logging workflow. These are ready to move into a settings table once auth is enabled."
        actions={<Button variant="primary"><Save className="h-4 w-4" /> Save</Button>}
      />
      <div className="grid grid-cols-2 gap-4">
        <SectionCard title="Trading Defaults">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Preferred Timezone" defaultValue="Asia/Katmandu" />
            <Field label="Default Account Type" defaultValue="Simulation" />
            <Field label="Default Risk %" defaultValue="0.5" />
            <Field label="Markets" defaultValue="Futures, Forex, Crypto, Equities" />
          </div>
        </SectionCard>
        <SectionCard title="Journal Taxonomy">
          <div className="space-y-3">
            <Field label="Setup Grades" defaultValue="A+, A, B, C" />
            <Field label="Psychology Tags" defaultValue="Calm, Focused, Hesitant, FOMO, Fear, Overconfident, Revenge Trading" />
            <Field label="Custom Tags" defaultValue="sweep, reclaim, early-entry, patient-entry" />
          </div>
        </SectionCard>
      </div>
    </>
  );
}

function Field({ label, defaultValue }: { label: string; defaultValue: string }) {
  return (
    <label className="block">
      <span className="text-xs text-slate-500">{label}</span>
      <input
        defaultValue={defaultValue}
        className="mt-1 h-10 w-full rounded-md border border-white/8 bg-surface-950 px-3 text-sm text-slate-200 outline-none focus:border-cyan-300/40"
      />
    </label>
  );
}
