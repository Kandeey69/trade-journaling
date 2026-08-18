import { createSupabaseServerClient, requireUser } from "@/lib/supabase/server";
import {
  mapTrade,
  type JournalEntryRow,
  type TradeScreenshotRow
} from "@/lib/data/mappers";
import type {
  AccountType,
  Direction,
  JournalEntryType,
  PsychologyTags,
  RuleState,
  SetupGrade,
  Trade
} from "@/types/domain";

export type JournalEntryFilters = {
  forwardTestId?: string;
  strategyId?: string;
  strategyVersionId?: string;
  setupId?: string;
  symbol?: string;
  direction?: Direction;
  setupGrade?: SetupGrade;
  entryType?: JournalEntryType;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
};

export type RuleCheckInput = {
  label: string;
  state: RuleState;
};

export type JournalEntryInput = {
  entryType: JournalEntryType;
  date: string;
  entryTime?: string | null;
  exitTime?: string | null;
  symbol: string;
  market: string;
  direction?: Direction | null;
  accountType: AccountType;
  forwardTestId?: string | null;
  strategyId?: string | null;
  strategyVersionId?: string | null;
  setupId?: string | null;
  entryPrice?: number | null;
  stopPrice?: number | null;
  initialTargetPrice?: number | null;
  exitPrice?: number | null;
  positionSize?: number | null;
  accountBalance?: number | null;
  riskPercent?: number | null;
  riskAmount?: number | null;
  plannedRr?: number | null;
  realizedR?: number | null;
  moneyPnl?: number | null;
  marketCondition?: string | null;
  session?: string | null;
  trendState?: "trend" | "range" | "mixed" | null;
  volatility?: "low" | "normal" | "high" | null;
  newsEnvironment?: string | null;
  customTags: string[];
  setupGrade?: SetupGrade | null;
  psychology: PsychologyTags;
  thesis?: string | null;
  executionNotes?: string | null;
  mistake?: string | null;
  lessonLearned?: string | null;
  postTradeReview?: string | null;
  missedReason?: string | null;
  expectedOutcome?: string | null;
  ruleChecks: RuleCheckInput[];
};

const tradeSelect = `
  *,
  trade_rule_checks (*),
  trade_screenshots (*)
`;

export async function getJournalEntries(filters: JournalEntryFilters = {}): Promise<Trade[]> {
  const user = await requireUser();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  let query = supabase
    .from("journal_entries")
    .select(tradeSelect)
    .eq("user_id", user.id)
    .order("trade_date", { ascending: false })
    .order("entry_time", { ascending: false, nullsFirst: false });

  if (filters.forwardTestId) query = query.eq("forward_test_id", filters.forwardTestId);
  if (filters.strategyId) query = query.eq("strategy_id", filters.strategyId);
  if (filters.strategyVersionId) query = query.eq("strategy_version_id", filters.strategyVersionId);
  if (filters.setupId) query = query.eq("setup_id", filters.setupId);
  if (filters.symbol) query = query.ilike("symbol", `%${filters.symbol}%`);
  if (filters.direction) query = query.eq("direction", filters.direction);
  if (filters.setupGrade) query = query.eq("setup_grade", filters.setupGrade);
  if (filters.entryType) query = query.eq("entry_type", filters.entryType);
  if (filters.dateFrom) query = query.gte("trade_date", filters.dateFrom);
  if (filters.dateTo) query = query.lte("trade_date", filters.dateTo);

  const { data, error } = await query;
  if (error) throw new Error(error.message);

  return Promise.all(((data ?? []) as JournalEntryRow[]).map((row) => withSignedScreenshots(row, supabase)));
}

export async function getRecentSymbols(limit = 8): Promise<string[]> {
  const entries = await getJournalEntries();
  const seen = new Set<string>();

  for (const entry of entries) {
    if (entry.symbol) {
      seen.add(entry.symbol.toUpperCase());
    }
    if (seen.size >= limit) {
      break;
    }
  }

  return Array.from(seen);
}

export async function getJournalEntry(id: string): Promise<Trade | null> {
  const user = await requireUser();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("journal_entries")
    .select(tradeSelect)
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? withSignedScreenshots(data as JournalEntryRow, supabase) : null;
}

export async function createJournalEntry(input: JournalEntryInput) {
  const user = await requireUser();
  const supabase = await createSupabaseServerClient();
  if (!supabase) throw new Error("Supabase is not configured.");
  await assertJournalRelationships(input, user.id);

  const { data, error } = await supabase
    .from("journal_entries")
    .insert({ ...toRow(input), user_id: user.id })
    .select("*")
    .single();

  if (error) throw new Error(error.message);

  await replaceRuleChecks(data.id as string, input.ruleChecks);
  return data.id as string;
}

export async function updateJournalEntry(id: string, input: JournalEntryInput) {
  const user = await requireUser();
  const supabase = await createSupabaseServerClient();
  if (!supabase) throw new Error("Supabase is not configured.");
  await assertJournalRelationships(input, user.id);

  const { error } = await supabase
    .from("journal_entries")
    .update({ ...toRow(input), updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) throw new Error(error.message);

  await replaceRuleChecks(id, input.ruleChecks);
  return id;
}

async function assertJournalRelationships(input: JournalEntryInput, userId: string) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) throw new Error("Supabase is not configured.");

  if (input.forwardTestId) {
    const { data, error } = await supabase
      .from("forward_tests")
      .select("strategy_id, strategy_version_id")
      .eq("id", input.forwardTestId)
      .eq("user_id", userId)
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!data) throw new Error("Forward test not found.");
    if (input.strategyId && data.strategy_id !== input.strategyId) {
      throw new Error("Selected strategy must match the forward test strategy.");
    }
    if (input.strategyVersionId && data.strategy_version_id !== input.strategyVersionId) {
      throw new Error("Selected version must match the forward test version.");
    }
  }

  if (input.strategyVersionId && input.strategyId) {
    const { data, error } = await supabase
      .from("strategy_versions")
      .select("id")
      .eq("id", input.strategyVersionId)
      .eq("strategy_id", input.strategyId)
      .eq("user_id", userId)
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!data) throw new Error("Strategy version must belong to the selected strategy.");
  }

  if (input.setupId && input.strategyId) {
    const { data, error } = await supabase
      .from("setups")
      .select("id")
      .eq("id", input.setupId)
      .eq("strategy_id", input.strategyId)
      .eq("user_id", userId)
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!data) throw new Error("Setup must belong to the selected strategy.");
  }
}

export async function deleteJournalEntry(id: string) {
  const user = await requireUser();
  const supabase = await createSupabaseServerClient();
  if (!supabase) throw new Error("Supabase is not configured.");

  const { error } = await supabase.from("journal_entries").delete().eq("id", id).eq("user_id", user.id);
  if (error) throw new Error(error.message);
}

export async function replaceRuleChecks(journalEntryId: string, ruleChecks: RuleCheckInput[]) {
  const user = await requireUser();
  const supabase = await createSupabaseServerClient();
  if (!supabase) throw new Error("Supabase is not configured.");

  const { error: deleteError } = await supabase
    .from("trade_rule_checks")
    .delete()
    .eq("journal_entry_id", journalEntryId)
    .eq("user_id", user.id);

  if (deleteError) throw new Error(deleteError.message);

  if (!ruleChecks.length) {
    return;
  }

  const { error: insertError } = await supabase.from("trade_rule_checks").insert(
    ruleChecks.map((rule, index) => ({
      user_id: user.id,
      journal_entry_id: journalEntryId,
      label: rule.label,
      state: rule.state,
      sort_order: index
    }))
  );

  if (insertError) throw new Error(insertError.message);
}

function toRow(input: JournalEntryInput) {
  return {
    entry_type: input.entryType,
    trade_date: input.date,
    entry_time: input.entryTime || null,
    exit_time: input.exitTime || null,
    symbol: input.symbol.toUpperCase(),
    market: input.market,
    direction: input.entryType === "trade_taken" ? input.direction : null,
    account_type: input.accountType,
    forward_test_id: input.forwardTestId || null,
    strategy_id: input.strategyId || null,
    strategy_version_id: input.strategyVersionId || null,
    setup_id: input.setupId || null,
    entry_price: input.entryPrice ?? null,
    stop_price: input.stopPrice ?? null,
    initial_target_price: input.initialTargetPrice ?? null,
    exit_price: input.exitPrice ?? null,
    position_size: input.positionSize ?? null,
    account_balance: input.accountBalance ?? null,
    risk_percent: input.riskPercent ?? null,
    risk_amount: input.riskAmount ?? null,
    planned_rr: input.plannedRr ?? null,
    realized_r: input.realizedR ?? null,
    money_pnl: input.moneyPnl ?? null,
    market_condition: input.marketCondition || null,
    session: input.session || null,
    day_of_week: new Intl.DateTimeFormat("en", { weekday: "long" }).format(new Date(`${input.date}T12:00:00`)),
    trend_state: input.trendState || null,
    volatility: input.volatility || null,
    news_environment: input.newsEnvironment || null,
    custom_tags: input.customTags,
    setup_grade: input.setupGrade || null,
    psychology: input.psychology,
    thesis: input.thesis || null,
    execution_notes: input.executionNotes || null,
    mistake: input.mistake || null,
    lesson_learned: input.lessonLearned || null,
    post_trade_review: input.postTradeReview || null,
    missed_reason: input.missedReason || null,
    expected_outcome: input.expectedOutcome || null
  };
}

async function withSignedScreenshots(
  row: JournalEntryRow,
  supabase: NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>
) {
  const screenshots = await Promise.all(
    (row.trade_screenshots ?? []).map(async (screenshot) => {
      const { data } = await supabase.storage
        .from("trade-screenshots")
        .createSignedUrl(screenshot.storage_path, 60 * 10);

      return {
        ...screenshot,
        signedUrl: data?.signedUrl
      } satisfies TradeScreenshotRow;
    })
  );

  return mapTrade({ ...row, trade_screenshots: screenshots });
}
