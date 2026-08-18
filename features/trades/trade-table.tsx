"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowDownUp, Search } from "lucide-react";
import type { ForwardTest, Setup, Strategy, Trade } from "@/types/domain";
import { calculateRuleAdherence } from "@/lib/analytics/performance";
import { formatDate, formatR } from "@/lib/utils/format";

export function TradeTable({
  trades,
  strategies,
  setups,
  forwardTests
}: {
  trades: Trade[];
  strategies: Strategy[];
  setups: Setup[];
  forwardTests: ForwardTest[];
}) {
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<"date" | "result" | "grade" | "adherence">("date");
  const [sortDescending, setSortDescending] = useState(true);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    return trades
      .filter((trade) => {
        if (!normalized) {
          return true;
        }

        const strategyName = strategies.find((strategy) => strategy.id === trade.strategyId)?.name ?? "";
        const setupName = setups.find((setup) => setup.id === trade.setupId)?.name ?? "";
        return [trade.symbol, trade.direction, strategyName, setupName, trade.session, trade.setupGrade, trade.thesis]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(normalized);
      })
      .sort((a, b) => {
        const comparison = compareTrades(a, b, sortKey);
        return sortDescending ? -comparison : comparison;
      });
  }, [query, setups, sortDescending, sortKey, strategies, trades]);

  return (
    <div className="rounded-lg border border-white/8 bg-surface-900">
      <div className="flex items-center justify-between border-b border-white/8 px-4 py-3">
        <div className="flex h-9 w-80 items-center gap-2 rounded-md border border-white/8 bg-surface-950 px-3 text-sm text-slate-500">
          <Search className="h-4 w-4" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="w-full bg-transparent text-slate-200 outline-none placeholder:text-slate-600"
            placeholder="Search trades"
          />
        </div>
        <div className="flex items-center gap-2">
          <select
            value={sortKey}
            onChange={(event) => setSortKey(event.target.value as typeof sortKey)}
            className="h-9 rounded-md border border-white/10 bg-white/5 px-3 text-sm text-slate-300 outline-none"
          >
            <option value="date">Date</option>
            <option value="result">Result R</option>
            <option value="grade">Grade</option>
            <option value="adherence">Adherence</option>
          </select>
          <button
            type="button"
            onClick={() => setSortDescending((value) => !value)}
            className="inline-flex h-9 items-center gap-2 rounded-md border border-white/10 bg-white/5 px-3 text-sm text-slate-300"
          >
            <ArrowDownUp className="h-4 w-4" />
            {sortDescending ? "Desc" : "Asc"}
          </button>
        </div>
      </div>

      <table className="w-full border-collapse text-left text-sm">
        <thead className="text-xs uppercase tracking-[0.12em] text-slate-600">
          <tr className="border-b border-white/8">
            <th className="px-4 py-3 font-medium">Date</th>
            <th className="px-4 py-3 font-medium">Time</th>
            <th className="px-4 py-3 font-medium">Symbol</th>
            <th className="px-4 py-3 font-medium">Direction</th>
            <th className="px-4 py-3 font-medium">Forward Test</th>
            <th className="px-4 py-3 font-medium">Setup</th>
            <th className="px-4 py-3 font-medium">Grade</th>
            <th className="px-4 py-3 font-medium">Result</th>
            <th className="px-4 py-3 font-medium">Rules</th>
            <th className="px-4 py-3 font-medium">Shots</th>
            <th className="px-4 py-3 font-medium">Notes</th>
          </tr>
        </thead>
        <tbody>
          {filtered.length ? filtered.map((trade) => {
            const setup = setups.find((item) => item.id === trade.setupId);
            const forwardTest = forwardTests.find((item) => item.id === trade.forwardTestId);
            const hasNotes = Boolean(trade.thesis || trade.executionNotes || trade.mistake || trade.lessonLearned || trade.postTradeReview);
            return (
              <tr key={trade.id} className="border-b border-white/6 last:border-0 hover:bg-white/[0.03]">
                <td className="px-4 py-3">
                  <Link href={`/trades/${trade.id}`} className="text-slate-200 hover:text-cyan-200">
                    {formatDate(trade.date)}
                  </Link>
                </td>
                <td className="px-4 py-3 font-mono text-slate-400">{trade.entryTime ?? "-"}</td>
                <td className="px-4 py-3 font-mono text-slate-200">{trade.symbol}</td>
                <td className="px-4 py-3 capitalize text-slate-300">{trade.direction ?? trade.entryType.replaceAll("_", " ")}</td>
                <td className="px-4 py-3 text-slate-300">{forwardTest?.name ?? "-"}</td>
                <td className="px-4 py-3 text-slate-400">{setup?.name ?? "-"}</td>
                <td className="px-4 py-3 font-mono text-slate-200">{trade.setupGrade ?? "-"}</td>
                <td className="px-4 py-3 font-mono">
                  {typeof trade.realizedR === "number" ? (
                    <span className={trade.realizedR >= 0 ? "text-accent-green" : "text-accent-red"}>
                      {formatR(trade.realizedR, { signed: true })}
                    </span>
                  ) : (
                    <span className="text-slate-500">Obs</span>
                  )}
                </td>
                <td className="px-4 py-3 font-mono text-slate-300">{calculateRuleAdherence(trade)}%</td>
                <td className="px-4 py-3 font-mono text-slate-400">{trade.screenshots.length}</td>
                <td className="px-4 py-3 text-slate-400">{hasNotes ? "Yes" : "-"}</td>
              </tr>
            );
          }) : (
            <tr>
              <td colSpan={11} className="px-4 py-10 text-center text-sm text-slate-500">
                No journal entries match the current view.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function compareTrades(a: Trade, b: Trade, sortKey: "date" | "result" | "grade" | "adherence") {
  if (sortKey === "result") return (a.realizedR ?? Number.NEGATIVE_INFINITY) - (b.realizedR ?? Number.NEGATIVE_INFINITY);
  if (sortKey === "adherence") return calculateRuleAdherence(a) - calculateRuleAdherence(b);
  if (sortKey === "grade") return gradeRank(a.setupGrade) - gradeRank(b.setupGrade);
  return `${a.date} ${a.entryTime ?? ""}`.localeCompare(`${b.date} ${b.entryTime ?? ""}`);
}

function gradeRank(grade: Trade["setupGrade"]) {
  if (grade === "A+") return 4;
  if (grade === "A") return 3;
  if (grade === "B") return 2;
  if (grade === "C") return 1;
  return 0;
}
