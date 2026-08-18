"use client";

import { useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { Calculator, Check, Save, UploadCloud } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { SectionCard } from "@/components/ui/section-card";
import { createJournalEntryAction, updateJournalEntryAction } from "@/lib/actions/domain-actions";
import { calculateRuleAdherence } from "@/lib/analytics/performance";
import { formatR } from "@/lib/utils/format";
import type {
  ForwardTest,
  JournalEntryType,
  RuleState,
  Setup,
  Strategy,
  StrategyVersion,
  Trade
} from "@/types/domain";

const entryTypes: Array<{ value: JournalEntryType; label: string }> = [
  { value: "trade_taken", label: "Trade Taken" },
  { value: "valid_setup_missed", label: "Valid Setup Missed" },
  { value: "valid_setup_skipped", label: "Valid Setup Skipped" },
  { value: "invalid_setup_observed", label: "Invalid Setup Observed" },
  { value: "no_trade_day", label: "No Trade Day" }
];

export function TradeEntryForm({
  mode,
  trade,
  forwardTests,
  strategies,
  strategyVersions,
  setups,
  defaultForwardTestId,
  defaultDate,
  defaultEntryTime,
  defaultAccountType = "simulation",
  defaultRiskPercent = 0.5,
  symbolSuggestions = []
}: {
  mode: "create" | "edit";
  trade?: Trade;
  forwardTests: ForwardTest[];
  strategies: Strategy[];
  strategyVersions: StrategyVersion[];
  setups: Setup[];
  defaultForwardTestId?: string;
  defaultDate?: string;
  defaultEntryTime?: string;
  defaultAccountType?: "simulation" | "funded-demo" | "live";
  defaultRiskPercent?: number;
  symbolSuggestions?: string[];
}) {
  const initialForwardTest = forwardTests.find((test) => test.id === (trade?.forwardTestId ?? defaultForwardTestId));
  const [entryType, setEntryType] = useState<JournalEntryType>(trade?.entryType ?? "trade_taken");
  const [forwardTestId, setForwardTestId] = useState(trade?.forwardTestId ?? initialForwardTest?.id ?? "");
  const [strategyId, setStrategyId] = useState(trade?.strategyId ?? initialForwardTest?.strategyId ?? strategies[0]?.id ?? "");
  const [versionId, setVersionId] = useState(trade?.strategyVersionId ?? initialForwardTest?.strategyVersionId ?? "");
  const [setupId, setSetupId] = useState(trade?.setupId ?? "");
  const [riskPercent, setRiskPercent] = useState(String(trade?.riskPercent ?? initialForwardTest?.defaultRiskPercent ?? defaultRiskPercent));
  const [direction, setDirection] = useState(trade?.direction ?? "long");
  const [entryPrice, setEntryPrice] = useState(valueForInput(trade?.entryPrice));
  const [stopPrice, setStopPrice] = useState(valueForInput(trade?.stopPrice));
  const [exitPrice, setExitPrice] = useState(valueForInput(trade?.exitPrice));
  const [realizedR, setRealizedR] = useState(valueForInput(trade?.realizedR));
  const [ruleStateOverrides, setRuleStateOverrides] = useState<Record<string, RuleState>>({});
  const [isDirty, setIsDirty] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const versions = strategyVersions.filter((version) => version.strategyId === strategyId);
  const strategySetups = setups.filter((setup) => setup.strategyId === strategyId);
  const effectiveVersionId = versions.some((version) => version.id === versionId) ? versionId : versions[0]?.id ?? "";
  const effectiveSetupId = strategySetups.some((setup) => setup.id === setupId) ? setupId : strategySetups[0]?.id ?? "";
  const activeStrategy = strategies.find((strategy) => strategy.id === strategyId);
  const selectedSetup = setups.find((setup) => setup.id === effectiveSetupId);
  const checklist =
    trade?.ruleChecks.length && mode === "edit"
      ? trade.ruleChecks
      : (selectedSetup?.checklist?.length ? selectedSetup.checklist : activeStrategy?.rules.entryRules ?? []).map((label) => ({
          id: label,
          label,
          state: "followed" as RuleState
        }));

  const action = mode === "edit" ? updateJournalEntryAction : createJournalEntryAction;
  const effectiveRuleChecks = checklist.map((rule) => ({
    ...rule,
    state: ruleStateOverrides[rule.label] ?? rule.state
  }));
  const liveAdherence = calculateRuleAdherence({
    id: "draft",
    entryType: "trade_taken",
    date: "",
    symbol: "",
    market: "",
    accountType: "simulation",
    dayOfWeek: "",
    customTags: [],
    psychology: {},
    ruleChecks: effectiveRuleChecks,
    screenshots: [],
    createdAt: "",
    updatedAt: ""
  });
  const suggestedR = calculateSuggestedR(direction, entryPrice, stopPrice, exitPrice);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        formRef.current?.requestSubmit();
      }
    }

    function onBeforeUnload(event: BeforeUnloadEvent) {
      if (!isDirty) return;
      event.preventDefault();
    }

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("beforeunload", onBeforeUnload);
    };
  }, [isDirty]);

  return (
    <form ref={formRef} action={action} onChange={() => setIsDirty(true)} onSubmit={() => setIsDirty(false)}>
      {trade ? <input type="hidden" name="journalEntryId" value={trade.id} /> : null}
      <PageHeader
        title={mode === "edit" ? "Edit Journal Entry" : "New Journal Entry"}
        description="Ctrl/Cmd + S saves. Ctrl/Cmd + N opens a fresh journal entry."
        actions={<SubmitButton />}
      />

      <div className="grid grid-cols-[1fr_360px] gap-4">
        <div className="space-y-4">
          <SectionCard title="Trade">
            <div className="grid grid-cols-5 gap-2">
              {entryTypes.map((type) => (
                <label
                  key={type.value}
                  className={`flex h-10 cursor-pointer items-center justify-center rounded-md border px-2 text-xs font-medium transition ${
                    entryType === type.value
                      ? "border-cyan-300/50 bg-cyan-300/12 text-cyan-100"
                      : "border-white/8 bg-white/[0.03] text-slate-400 hover:text-slate-100"
                  }`}
                >
                  <input
                    type="radio"
                    name="entryType"
                    value={type.value}
                    checked={entryType === type.value}
                    onChange={() => setEntryType(type.value)}
                    className="sr-only"
                  />
                  {type.label}
                </label>
              ))}
            </div>
            <div className="mt-4 grid grid-cols-6 gap-3">
              <Select
                name="forwardTestId"
                label="Forward Test"
                value={forwardTestId}
                onChange={(event) => {
                  const nextForwardTestId = event.target.value;
                  setForwardTestId(nextForwardTestId);
                  const selectedTest = forwardTests.find((test) => test.id === nextForwardTestId);
                  if (selectedTest) {
                    const nextSetups = setups.filter((setup) => setup.strategyId === selectedTest.strategyId);
                    setStrategyId(selectedTest.strategyId);
                    setVersionId(selectedTest.strategyVersionId);
                    setSetupId(nextSetups[0]?.id ?? "");
                    setRiskPercent(String(selectedTest.defaultRiskPercent));
                  }
                }}
                options={[["", "None"], ...forwardTests.map((test) => [test.id, test.name] as [string, string])]}
                className="col-span-2"
              />
              <Field name="symbol" label="Symbol" list="symbol-suggestions" defaultValue={trade?.symbol ?? symbolSuggestions[0] ?? ""} required />
              <datalist id="symbol-suggestions">
                {Array.from(new Set([...symbolSuggestions, "NQ", "MNQ", "ES", "MES", "CL", "GC"])).map((symbol) => (
                  <option key={symbol} value={symbol} />
                ))}
              </datalist>
              <Select name="direction" label="Direction" value={direction} onChange={(event) => setDirection(event.target.value as "long" | "short")} options={[["long", "Long"], ["short", "Short"]]} />
              <Field name="date" label="Date" type="date" defaultValue={trade?.date ?? defaultDate ?? new Date().toISOString().slice(0, 10)} required />
              <Field name="entryTime" label="Entry Time" type="time" defaultValue={trade?.entryTime ?? defaultEntryTime} />
              <Field name="exitTime" label="Exit Time" type="time" defaultValue={trade?.exitTime} />
            </div>
          </SectionCard>

          <SectionCard title="Setup">
            <div className="grid grid-cols-4 gap-3">
              <Select name="market" label="Market" defaultValue={trade?.market ?? "Futures"} options={[["Futures", "Futures"], ["Forex", "Forex"], ["Crypto", "Crypto"], ["Equities", "Equities"]]} />
              <Select
                name="accountType"
                label="Account Type"
                defaultValue={trade?.accountType ?? defaultAccountType}
                options={[["simulation", "Simulation"], ["funded-demo", "Funded Demo"], ["live", "Live"]]}
              />
              <Select
                name="strategyId"
                label="Strategy"
                value={strategyId}
                onChange={(event) => {
                  const nextStrategyId = event.target.value;
                  const nextVersions = strategyVersions.filter((version) => version.strategyId === nextStrategyId);
                  const nextSetups = setups.filter((setup) => setup.strategyId === nextStrategyId);
                  setStrategyId(nextStrategyId);
                  setVersionId(nextVersions[0]?.id ?? "");
                  setSetupId(nextSetups[0]?.id ?? "");
                }}
                options={strategies.map((strategy) => [strategy.id, strategy.name])}
              />
              <Select
                name="strategyVersionId"
                label="Version"
                value={effectiveVersionId}
                onChange={(event) => setVersionId(event.target.value)}
                options={versions.map((version) => [version.id, version.versionName])}
              />
              <Select
                name="setupId"
                label="Setup"
                value={effectiveSetupId}
                onChange={(event) => setSetupId(event.target.value)}
                options={strategySetups.map((setup) => [setup.id, setup.name])}
              />
              <Select name="setupGrade" label="Setup Grade" defaultValue={trade?.setupGrade ?? ""} options={[["", "None"], ["A+", "A+"], ["A", "A"], ["B", "B"], ["C", "C"]]} />
            </div>
          </SectionCard>

          {entryType === "trade_taken" ? (
            <SectionCard title="Execution">
              <div className="grid grid-cols-5 gap-3">
                <Field name="entryPrice" label="Entry" type="number" step="0.01" value={entryPrice} onChange={(event) => setEntryPrice(event.target.value)} />
                <Field name="stopPrice" label="Stop" type="number" step="0.01" value={stopPrice} onChange={(event) => setStopPrice(event.target.value)} />
                <Field name="initialTargetPrice" label="Initial Target" type="number" step="0.01" defaultValue={trade?.initialTargetPrice} />
                <Field name="exitPrice" label="Exit" type="number" step="0.01" value={exitPrice} onChange={(event) => setExitPrice(event.target.value)} />
                <Field name="positionSize" label="Position Size" type="number" step="0.01" defaultValue={trade?.positionSize} />
              </div>
            </SectionCard>
          ) : null}

          {entryType === "trade_taken" ? (
            <SectionCard title="Risk / Result">
              <div className="grid grid-cols-5 gap-3">
                <Field name="accountBalance" label="Account Balance" type="number" step="0.01" defaultValue={trade?.accountBalance} />
                <Field name="riskPercent" label="Risk %" type="number" step="0.01" min={0} value={riskPercent} onChange={(event) => setRiskPercent(event.target.value)} />
                <Field name="riskAmount" label="Risk Amount" type="number" step="0.01" defaultValue={trade?.riskAmount} />
                <Field name="plannedRr" label="Planned R:R" type="number" step="0.01" defaultValue={trade?.plannedRr} />
                <Field name="realizedR" label="Realized R" step="0.01" placeholder="2.5, -1, 0" value={realizedR} onChange={(event) => setRealizedR(event.target.value)} />
              </div>
              {suggestedR !== null ? (
                <button
                  type="button"
                  onClick={() => {
                    setRealizedR(suggestedR.toFixed(2));
                    setIsDirty(true);
                  }}
                  className="mt-3 inline-flex items-center gap-2 rounded-md border border-cyan-300/20 bg-cyan-300/10 px-3 py-2 text-xs text-cyan-100"
                >
                  <Calculator className="h-3.5 w-3.5" />
                  Suggested realized R: {formatR(suggestedR, { signed: true })}
                </button>
              ) : null}
            </SectionCard>
          ) : (
            <SectionCard title="Observation Details">
              <div className="grid grid-cols-2 gap-3">
                <Field name="missedReason" label="Reason" defaultValue={trade?.missedReason} placeholder="Why was this setup missed, skipped, or invalid?" />
                <Field name="expectedOutcome" label="Expected Outcome" defaultValue={trade?.expectedOutcome} placeholder="Optional expected R or narrative" />
              </div>
            </SectionCard>
          )}

          <SectionCard title="Context">
            <div className="grid grid-cols-4 gap-3">
              <Field name="marketCondition" label="Market Condition" defaultValue={trade?.marketCondition} />
              <Field name="session" label="Session" defaultValue={trade?.session ?? activeStrategy?.tradingSession} />
              <Select name="trendState" label="Trend State" defaultValue={trade?.trendState ?? ""} options={[["", "None"], ["trend", "Trend"], ["range", "Range"], ["mixed", "Mixed"]]} />
              <Select name="volatility" label="Volatility" defaultValue={trade?.volatility ?? ""} options={[["", "None"], ["low", "Low"], ["normal", "Normal"], ["high", "High"]]} />
              <Field name="newsEnvironment" label="News Environment" defaultValue={trade?.newsEnvironment} />
              <Field name="customTags" label="Custom Tags" defaultValue={trade?.customTags.join(", ")} placeholder="sweep, clean-reclaim" />
            </div>
          </SectionCard>

          <SectionCard title="Psychology">
            <div className="grid grid-cols-4 gap-3">
              <Field name="confidence" label="Confidence" type="number" min={1} max={10} defaultValue={trade?.psychology.confidence} />
              <Field name="emotionalState" label="Emotional State" defaultValue={trade?.psychology.emotionalState} />
            </div>
            <div className="mt-3 grid grid-cols-7 gap-2">
              {[
                ["calm", "Calm"],
                ["focused", "Focused"],
                ["hesitation", "Hesitation"],
                ["fomo", "FOMO"],
                ["fear", "Fear"],
                ["overconfidence", "Overconfidence"],
                ["revengeTrading", "Revenge"]
              ].map(([name, label]) => (
                <label key={name} className="flex items-center gap-2 rounded-md border border-white/8 bg-white/[0.03] px-2 py-2 text-xs text-slate-400">
                  <input type="checkbox" name={name} defaultChecked={Boolean(trade?.psychology[name as keyof typeof trade.psychology])} />
                  {label}
                </label>
              ))}
            </div>
          </SectionCard>

          <SectionCard title="Review">
            <div className="grid grid-cols-2 gap-3">
              <Textarea name="thesis" label="Trade Thesis" defaultValue={trade?.thesis} />
              <Textarea name="executionNotes" label="Execution Notes" defaultValue={trade?.executionNotes} />
              <Textarea name="mistake" label="Mistake" defaultValue={trade?.mistake} />
              <Textarea name="lessonLearned" label="Lesson Learned" defaultValue={trade?.lessonLearned} />
              <Textarea name="postTradeReview" label="Post-Trade Review" defaultValue={trade?.postTradeReview} className="col-span-2" />
            </div>
          </SectionCard>
        </div>

        <div className="space-y-4">
          <SectionCard title="Rules" description={`Live adherence: ${liveAdherence}%`}>
            <div className="space-y-3">
              {checklist.length ? checklist.map((rule) => (
                <RuleToggle
                  key={rule.id}
                  label={rule.label}
                  state={ruleStateOverrides[rule.label] ?? rule.state}
                  onChange={(state) => {
                    setRuleStateOverrides((current) => ({ ...current, [rule.label]: state }));
                    setIsDirty(true);
                  }}
                />
              )) : (
                <p className="text-sm text-slate-500">No checklist rules for the selected setup or strategy.</p>
              )}
            </div>
          </SectionCard>

          <SectionCard title="Screenshots" description={mode === "create" ? "Save the trade first, then upload screenshots from its detail page." : "Screenshot upload is available on the saved trade detail page."}>
            <div className="rounded-md border border-dashed border-white/15 bg-white/[0.03] px-4 py-8 text-center">
              <UploadCloud className="mx-auto h-8 w-8 text-slate-500" />
              <div className="mt-3 text-sm font-medium text-slate-300">Private Supabase Storage</div>
              <div className="mt-1 text-xs text-slate-500">Before, Entry, During, Exit, Review</div>
            </div>
          </SectionCard>
        </div>
      </div>
    </form>
  );
}

function Field({
  label,
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className={`block ${className ?? ""}`}>
      <span className="text-xs text-slate-500">{label}</span>
      <input
        {...props}
        className="mt-1 h-10 w-full rounded-md border border-white/8 bg-surface-950 px-3 text-sm text-slate-200 outline-none placeholder:text-slate-600 focus:border-cyan-300/40"
      />
    </label>
  );
}

function Select({
  label,
  options,
  className,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  options: Array<[string, string]>;
}) {
  return (
    <label className={`block ${className ?? ""}`}>
      <span className="text-xs text-slate-500">{label}</span>
      <select
        {...props}
        className="mt-1 h-10 w-full rounded-md border border-white/8 bg-surface-950 px-3 text-sm text-slate-200 outline-none focus:border-cyan-300/40"
      >
        {options.length ? options.map(([value, labelText]) => (
          <option key={value} value={value}>
            {labelText}
          </option>
        )) : <option value="">None available</option>}
      </select>
    </label>
  );
}

function Textarea({
  label,
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) {
  return (
    <label className={`block ${className ?? ""}`}>
      <span className="text-xs text-slate-500">{label}</span>
      <textarea
        {...props}
        rows={4}
        className="mt-1 w-full resize-none rounded-md border border-white/8 bg-surface-950 px-3 py-2 text-sm text-slate-200 outline-none placeholder:text-slate-600 focus:border-cyan-300/40"
      />
    </label>
  );
}

function RuleToggle({
  label,
  state,
  onChange
}: {
  label: string;
  state: RuleState;
  onChange: (state: RuleState) => void;
}) {
  return (
    <div className="rounded-md border border-white/8 bg-white/[0.03] p-3">
      <input type="hidden" name="ruleLabel" value={label} />
      <input type="hidden" name="ruleState" value={state} />
      <div className="text-sm text-slate-200">{label}</div>
      <div className="mt-3 grid grid-cols-3 gap-1">
        {(["followed", "violated", "not_applicable"] as RuleState[]).map((option) => (
          <button
            type="button"
            key={option}
            onClick={() => onChange(option)}
            className={`h-8 rounded border text-[11px] capitalize ${
              state === option
                ? "border-cyan-300/50 bg-cyan-300/12 text-cyan-100"
                : "border-white/8 text-slate-500 hover:text-slate-200"
            }`}
          >
            {option.replace("_", " ")}
          </button>
        ))}
      </div>
    </div>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" variant="primary" disabled={pending}>
      {pending ? <Save className="h-4 w-4" /> : <Check className="h-4 w-4" />}
      {pending ? "Saving..." : "Save Entry"}
    </Button>
  );
}

function valueForInput(value: number | undefined) {
  return typeof value === "number" ? String(value) : "";
}

function calculateSuggestedR(direction: string, entryValue: string, stopValue: string, exitValue: string) {
  const entry = Number(entryValue);
  const stop = Number(stopValue);
  const exit = Number(exitValue);

  if (![entry, stop, exit].every(Number.isFinite)) return null;

  const riskPerUnit = direction === "short" ? stop - entry : entry - stop;
  if (riskPerUnit <= 0) return null;

  const pnlPerUnit = direction === "short" ? entry - exit : exit - entry;
  return pnlPerUnit / riskPerUnit;
}
