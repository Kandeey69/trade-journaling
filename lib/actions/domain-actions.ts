"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createForwardTest } from "@/lib/data/forward-tests";
import { createJournalEntry, updateJournalEntry, type RuleCheckInput } from "@/lib/data/journal-entries";
import { optionalNumber, optionalString, splitCsv, splitLines } from "@/lib/data/mappers";
import { deleteTradeScreenshot, uploadTradeScreenshots } from "@/lib/data/screenshots";
import { createSetup } from "@/lib/data/setups";
import { createStrategy, updateStrategy } from "@/lib/data/strategies";
import { createStrategyVersion } from "@/lib/data/strategy-versions";
import type { Direction, RuleState } from "@/types/domain";

export async function createStrategyAction(formData: FormData) {
  const name = requiredText(formData, "name", "Strategy name is required.");
  await createStrategy({
    name,
    description: String(formData.get("description") ?? ""),
    market: requiredText(formData, "market", "Market is required."),
    instrument: requiredText(formData, "instrument", "Instrument is required."),
    timeframe: requiredText(formData, "timeframe", "Timeframe is required."),
    tradingSession: requiredText(formData, "tradingSession", "Trading session is required."),
    status: enumValue(formData, "status", ["active", "archived", "researching"], "researching"),
    entryRules: splitLines(formData.get("entryRules")),
    exitRules: splitLines(formData.get("exitRules")),
    stopLossRules: splitLines(formData.get("stopLossRules")),
    takeProfitRules: splitLines(formData.get("takeProfitRules")),
    riskRules: splitLines(formData.get("riskRules")),
    filters: splitLines(formData.get("filters")),
    invalidationConditions: splitLines(formData.get("invalidationConditions"))
  });

  revalidatePath("/forward-tests/strategies");
}

export async function updateStrategyAction(formData: FormData) {
  const id = requiredText(formData, "strategyId", "Strategy id is required.");
  await updateStrategy(id, {
    name: requiredText(formData, "name", "Strategy name is required."),
    description: String(formData.get("description") ?? ""),
    market: requiredText(formData, "market", "Market is required."),
    instrument: requiredText(formData, "instrument", "Instrument is required."),
    timeframe: requiredText(formData, "timeframe", "Timeframe is required."),
    tradingSession: requiredText(formData, "tradingSession", "Trading session is required."),
    status: enumValue(formData, "status", ["active", "archived", "researching"], "researching"),
    entryRules: splitLines(formData.get("entryRules")),
    exitRules: splitLines(formData.get("exitRules")),
    stopLossRules: splitLines(formData.get("stopLossRules")),
    takeProfitRules: splitLines(formData.get("takeProfitRules")),
    riskRules: splitLines(formData.get("riskRules")),
    filters: splitLines(formData.get("filters")),
    invalidationConditions: splitLines(formData.get("invalidationConditions"))
  });

  revalidatePath("/forward-tests/strategies");
}

export async function createStrategyVersionAction(formData: FormData) {
  await createStrategyVersion({
    strategyId: requiredText(formData, "strategyId", "Strategy is required."),
    versionName: requiredText(formData, "versionName", "Version name is required."),
    notes: String(formData.get("notes") ?? "")
  });

  revalidatePath("/forward-tests/strategies");
  revalidatePath("/forward-tests/active");
}

export async function createSetupAction(formData: FormData) {
  await createSetup({
    strategyId: requiredText(formData, "strategyId", "Strategy is required."),
    name: requiredText(formData, "name", "Setup name is required."),
    description: String(formData.get("description") ?? ""),
    checklist: splitLines(formData.get("checklist")),
    active: formData.get("active") !== "false"
  });

  revalidatePath("/forward-tests/strategies");
  revalidatePath("/forward-tests/setups");
  revalidatePath("/trades/new");
}

export async function createForwardTestAction(formData: FormData) {
  const targetTradeCount = optionalNumber(formData.get("targetTradeCount")) ?? 0;
  if (targetTradeCount <= 0) {
    throw new Error("Target trade count must be greater than 0.");
  }

  await createForwardTest({
    name: requiredText(formData, "name", "Forward test name is required."),
    strategyId: requiredText(formData, "strategyId", "Strategy is required."),
    strategyVersionId: requiredText(formData, "strategyVersionId", "Strategy version is required."),
    startDate: requiredText(formData, "startDate", "Start date is required."),
    endDate: optionalString(formData.get("endDate")),
    targetTradeCount,
    accountType: enumValue(formData, "accountType", ["simulation", "funded-demo", "live"], "simulation"),
    defaultRiskPercent: optionalNumber(formData.get("defaultRiskPercent")) ?? 0,
    status: enumValue(formData, "status", ["planned", "active", "paused", "completed", "abandoned"], "planned"),
    notes: String(formData.get("notes") ?? "")
  });

  revalidatePath("/forward-tests/active");
  revalidatePath("/dashboard");
}

export async function createJournalEntryAction(formData: FormData) {
  const id = await createJournalEntry(parseJournalForm(formData));
  revalidateJournalPaths(id);
  redirect(`/trades/${id}`);
}

export async function updateJournalEntryAction(formData: FormData) {
  const id = requiredText(formData, "journalEntryId", "Journal entry id is required.");
  await updateJournalEntry(id, parseJournalForm(formData));
  revalidateJournalPaths(id);
  redirect(`/trades/${id}`);
}

export async function uploadScreenshotsAction(formData: FormData) {
  const journalEntryId = requiredText(formData, "journalEntryId", "Trade id is required.");
  const category = enumValue(
    formData,
    "category",
    ["before", "entry", "during", "exit", "review"],
    "review"
  );
  const files = formData.getAll("screenshots").filter((item): item is File => item instanceof File);
  await uploadTradeScreenshots({ journalEntryId, category, files });
  revalidateJournalPaths(journalEntryId);
}

export async function deleteScreenshotAction(formData: FormData) {
  const screenshotId = requiredText(formData, "screenshotId", "Screenshot id is required.");
  const journalEntryId = requiredText(formData, "journalEntryId", "Trade id is required.");
  await deleteTradeScreenshot(screenshotId);
  revalidateJournalPaths(journalEntryId);
}

function parseJournalForm(formData: FormData) {
  const entryType = enumValue(
    formData,
    "entryType",
    ["trade_taken", "valid_setup_missed", "valid_setup_skipped", "invalid_setup_observed", "no_trade_day"],
    "trade_taken"
  );

  const direction = enumValue(formData, "direction", ["long", "short", ""], "") || null;
  if (entryType === "trade_taken" && !direction) {
    throw new Error("Trade Taken entries require long or short direction.");
  }

  const realizedR = optionalNumber(formData.get("realizedR"));
  if (formData.get("realizedR") && realizedR === null) {
    throw new Error("Realized R must be numeric.");
  }

  return {
    entryType,
    date: requiredText(formData, "date", "Date is required."),
    entryTime: optionalString(formData.get("entryTime")),
    exitTime: optionalString(formData.get("exitTime")),
    symbol: requiredText(formData, "symbol", "Symbol is required."),
    market: requiredText(formData, "market", "Market is required."),
    direction: direction as Direction | null,
    accountType: enumValue(formData, "accountType", ["simulation", "funded-demo", "live"], "simulation"),
    forwardTestId: optionalString(formData.get("forwardTestId")),
    strategyId: optionalString(formData.get("strategyId")),
    strategyVersionId: optionalString(formData.get("strategyVersionId")),
    setupId: optionalString(formData.get("setupId")),
    entryPrice: optionalNumber(formData.get("entryPrice")),
    stopPrice: optionalNumber(formData.get("stopPrice")),
    initialTargetPrice: optionalNumber(formData.get("initialTargetPrice")),
    exitPrice: optionalNumber(formData.get("exitPrice")),
    positionSize: optionalNumber(formData.get("positionSize")),
    accountBalance: optionalNumber(formData.get("accountBalance")),
    riskPercent: optionalNumber(formData.get("riskPercent")),
    riskAmount: optionalNumber(formData.get("riskAmount")),
    plannedRr: optionalNumber(formData.get("plannedRr")),
    realizedR,
    moneyPnl: optionalNumber(formData.get("moneyPnl")),
    marketCondition: optionalString(formData.get("marketCondition")),
    session: optionalString(formData.get("session")),
    trendState: enumValue(formData, "trendState", ["trend", "range", "mixed", ""], "") || null,
    volatility: enumValue(formData, "volatility", ["low", "normal", "high", ""], "") || null,
    newsEnvironment: optionalString(formData.get("newsEnvironment")),
    customTags: splitCsv(formData.get("customTags")),
    setupGrade: enumValue(formData, "setupGrade", ["A+", "A", "B", "C", ""], "") || null,
    psychology: {
      confidence: optionalNumber(formData.get("confidence")) ?? undefined,
      emotionalState: optionalString(formData.get("emotionalState")) ?? undefined,
      hesitation: formData.get("hesitation") === "on",
      fomo: formData.get("fomo") === "on",
      revengeTrading: formData.get("revengeTrading") === "on",
      fear: formData.get("fear") === "on",
      overconfidence: formData.get("overconfidence") === "on",
      calm: formData.get("calm") === "on",
      focused: formData.get("focused") === "on"
    },
    thesis: optionalString(formData.get("thesis")),
    executionNotes: optionalString(formData.get("executionNotes")),
    mistake: optionalString(formData.get("mistake")),
    lessonLearned: optionalString(formData.get("lessonLearned")),
    postTradeReview: optionalString(formData.get("postTradeReview")),
    missedReason: optionalString(formData.get("missedReason")),
    expectedOutcome: optionalString(formData.get("expectedOutcome")),
    ruleChecks: parseRuleChecks(formData)
  };
}

function parseRuleChecks(formData: FormData): RuleCheckInput[] {
  const labels = formData.getAll("ruleLabel").map((item) => String(item));
  const states = formData.getAll("ruleState").map((item) => String(item) as RuleState);

  return labels
    .map((label, index) => ({
      label,
      state: ["followed", "violated", "not_applicable"].includes(states[index])
        ? states[index]
        : "not_applicable"
    }))
    .filter((rule) => rule.label.trim());
}

function requiredText(formData: FormData, key: string, message: string) {
  const value = String(formData.get(key) ?? "").trim();
  if (!value) {
    throw new Error(message);
  }
  return value;
}

function enumValue<const T extends string>(
  formData: FormData,
  key: string,
  allowed: readonly T[],
  fallback: T
) {
  const value = String(formData.get(key) ?? fallback) as T;
  return allowed.includes(value) ? value : fallback;
}

function revalidateJournalPaths(id: string) {
  revalidatePath("/dashboard");
  revalidatePath("/trades");
  revalidatePath(`/trades/${id}`);
  revalidatePath("/forward-tests/active");
}
