import { createSupabaseServerClient, requireUser } from "@/lib/supabase/server";
import { mapStrategy, type StrategyRow } from "@/lib/data/mappers";
import type { Strategy, StrategyStatus } from "@/types/domain";

export type StrategyInput = {
  name: string;
  description: string;
  market: string;
  instrument: string;
  timeframe: string;
  tradingSession: string;
  status: StrategyStatus;
  entryRules: string[];
  exitRules: string[];
  stopLossRules: string[];
  takeProfitRules: string[];
  riskRules: string[];
  filters: string[];
  invalidationConditions: string[];
};

export async function getStrategies(): Promise<Strategy[]> {
  const user = await requireUser();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("strategies")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return ((data ?? []) as StrategyRow[]).map(mapStrategy);
}

export async function getStrategy(id: string): Promise<Strategy | null> {
  const user = await requireUser();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("strategies")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? mapStrategy(data as StrategyRow) : null;
}

export async function createStrategy(input: StrategyInput) {
  const user = await requireUser();
  const supabase = await createSupabaseServerClient();
  if (!supabase) throw new Error("Supabase is not configured.");

  const { data, error } = await supabase
    .from("strategies")
    .insert(toRow(input, user.id))
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return mapStrategy(data as StrategyRow);
}

export async function updateStrategy(id: string, input: StrategyInput) {
  const user = await requireUser();
  const supabase = await createSupabaseServerClient();
  if (!supabase) throw new Error("Supabase is not configured.");

  const { data, error } = await supabase
    .from("strategies")
    .update({ ...toRow(input, user.id), updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", user.id)
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return mapStrategy(data as StrategyRow);
}

function toRow(input: StrategyInput, userId: string) {
  return {
    user_id: userId,
    name: input.name,
    description: input.description,
    market: input.market,
    instrument: input.instrument,
    timeframe: input.timeframe,
    trading_session: input.tradingSession,
    entry_rules: input.entryRules,
    exit_rules: input.exitRules,
    stop_loss_rules: input.stopLossRules,
    take_profit_rules: input.takeProfitRules,
    risk_rules: input.riskRules,
    filters: input.filters,
    invalidation_conditions: input.invalidationConditions,
    status: input.status
  };
}
