import Link from "next/link";
import type { ForwardTest, Setup, Strategy, StrategyVersion } from "@/types/domain";

export type JournalFilterParams = {
  dateFrom?: string;
  dateTo?: string;
  forwardTestId?: string;
  strategyId?: string;
  strategyVersionId?: string;
  setupId?: string;
  symbol?: string;
  direction?: string;
  grade?: string;
  entryType?: string;
  adherence?: string;
  search?: string;
  quick?: string;
};

export function JournalFilterBar({
  filters,
  forwardTests,
  strategies,
  strategyVersions,
  setups
}: {
  filters: JournalFilterParams;
  forwardTests: ForwardTest[];
  strategies: Strategy[];
  strategyVersions: StrategyVersion[];
  setups: Setup[];
}) {
  return (
    <div className="mb-4 rounded-lg border border-white/8 bg-surface-900 p-3">
      <form action="/trades" className="grid grid-cols-8 gap-2">
        <Input name="dateFrom" label="From" type="date" defaultValue={filters.dateFrom} />
        <Input name="dateTo" label="To" type="date" defaultValue={filters.dateTo} />
        <Select name="forwardTestId" label="Test" defaultValue={filters.forwardTestId} options={forwardTests.map((test) => [test.id, test.name])} />
        <Select name="strategyId" label="Strategy" defaultValue={filters.strategyId} options={strategies.map((strategy) => [strategy.id, strategy.name])} />
        <Select name="strategyVersionId" label="Version" defaultValue={filters.strategyVersionId} options={strategyVersions.map((version) => [version.id, version.versionName])} />
        <Select name="setupId" label="Setup" defaultValue={filters.setupId} options={setups.map((setup) => [setup.id, setup.name])} />
        <Input name="symbol" label="Symbol" defaultValue={filters.symbol} />
        <Select
          name="direction"
          label="Direction"
          defaultValue={filters.direction}
          options={[
            ["long", "Long"],
            ["short", "Short"]
          ]}
        />
        <Select
          name="grade"
          label="Grade"
          defaultValue={filters.grade}
          options={[
            ["A+", "A+"],
            ["A", "A"],
            ["B", "B"],
            ["C", "C"]
          ]}
        />
        <Select
          name="entryType"
          label="Type"
          defaultValue={filters.entryType}
          options={[
            ["trade_taken", "Trade"],
            ["valid_setup_missed", "Missed"],
            ["valid_setup_skipped", "Skipped"],
            ["invalid_setup_observed", "Invalid"],
            ["no_trade_day", "No Trade"]
          ]}
        />
        <Input name="adherence" label="Min Rules %" type="number" min={0} max={100} defaultValue={filters.adherence} />
        <Input name="search" label="Search" defaultValue={filters.search} className="col-span-2" />
        <button type="submit" className="mt-5 h-9 rounded-md bg-cyan-300 px-3 text-sm font-semibold text-surface-950">
          Apply
        </button>
        <Link href="/trades" className="mt-5 flex h-9 items-center justify-center rounded-md border border-white/10 bg-white/5 px-3 text-sm text-slate-300">
          Clear
        </Link>
      </form>
      <div className="mt-3 flex flex-wrap gap-2">
        {[
          ["today", "Today"],
          ["week", "This Week"],
          ["month", "This Month"],
          ["winners", "Winners"],
          ["losers", "Losers"],
          ["violations", "Rule Violations"],
          ["best", "A/A+ Setups"]
        ].map(([value, label]) => (
          <Link
            key={value}
            href={`/trades?quick=${value}`}
            className="rounded border border-white/8 bg-white/[0.03] px-2.5 py-1 text-xs text-slate-400 hover:text-slate-100"
          >
            {label}
          </Link>
        ))}
      </div>
    </div>
  );
}

function Input({
  label,
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className={`block ${className ?? ""}`}>
      <span className="text-[11px] text-slate-500">{label}</span>
      <input {...props} className="mt-1 h-9 w-full rounded-md border border-white/8 bg-surface-950 px-2 text-sm text-slate-200 outline-none" />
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
      <span className="text-[11px] text-slate-500">{label}</span>
      <select {...props} className="mt-1 h-9 w-full rounded-md border border-white/8 bg-surface-950 px-2 text-sm text-slate-200 outline-none">
        <option value="">Any</option>
        {options.map(([value, labelText]) => (
          <option key={value} value={value}>
            {labelText}
          </option>
        ))}
      </select>
    </label>
  );
}
