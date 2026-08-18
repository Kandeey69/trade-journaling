import { createSupabaseServerClient, requireUser } from "@/lib/supabase/server";
import { mapStrategyVersion, type StrategyVersionRow } from "@/lib/data/mappers";
import { getStrategy } from "@/lib/data/strategies";
import type { StrategyRuleSet, StrategyVersion } from "@/types/domain";

export async function getStrategyVersions(strategyId?: string): Promise<StrategyVersion[]> {
  const user = await requireUser();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  let query = supabase
    .from("strategy_versions")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (strategyId) {
    query = query.eq("strategy_id", strategyId);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return ((data ?? []) as StrategyVersionRow[]).map(mapStrategyVersion);
}

export async function createStrategyVersion(input: {
  strategyId: string;
  versionName: string;
  notes: string;
  rulesSnapshot?: StrategyRuleSet;
}) {
  const user = await requireUser();
  const supabase = await createSupabaseServerClient();
  if (!supabase) throw new Error("Supabase is not configured.");

  const strategy = await getStrategy(input.strategyId);
  if (!strategy) {
    throw new Error("Strategy not found.");
  }

  const { data, error } = await supabase
    .from("strategy_versions")
    .insert({
      user_id: user.id,
      strategy_id: input.strategyId,
      version_name: input.versionName,
      notes: input.notes,
      rules_snapshot: input.rulesSnapshot ?? strategy.rules
    })
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return mapStrategyVersion(data as StrategyVersionRow);
}
