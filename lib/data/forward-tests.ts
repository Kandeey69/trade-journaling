import { createSupabaseServerClient, requireUser } from "@/lib/supabase/server";
import { mapForwardTest, type ForwardTestRow } from "@/lib/data/mappers";
import type { AccountType, ForwardTest, ForwardTestStatus } from "@/types/domain";

export type ForwardTestInput = {
  name: string;
  strategyId: string;
  strategyVersionId: string;
  startDate: string;
  endDate?: string | null;
  targetTradeCount: number;
  accountType: AccountType;
  defaultRiskPercent: number;
  status: ForwardTestStatus;
  notes: string;
};

export async function getForwardTests(): Promise<ForwardTest[]> {
  const user = await requireUser();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("forward_tests")
    .select("*")
    .eq("user_id", user.id)
    .order("start_date", { ascending: false });

  if (error) throw new Error(error.message);
  return ((data ?? []) as ForwardTestRow[]).map(mapForwardTest);
}

export async function getForwardTest(id: string): Promise<ForwardTest | null> {
  const user = await requireUser();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("forward_tests")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? mapForwardTest(data as ForwardTestRow) : null;
}

export async function createForwardTest(input: ForwardTestInput) {
  const user = await requireUser();
  const supabase = await createSupabaseServerClient();
  if (!supabase) throw new Error("Supabase is not configured.");
  await assertVersionBelongsToStrategy(input.strategyVersionId, input.strategyId, user.id);

  const { data, error } = await supabase
    .from("forward_tests")
    .insert({ ...toRow(input), user_id: user.id })
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return mapForwardTest(data as ForwardTestRow);
}

export async function updateForwardTest(id: string, input: ForwardTestInput) {
  const user = await requireUser();
  const supabase = await createSupabaseServerClient();
  if (!supabase) throw new Error("Supabase is not configured.");
  await assertVersionBelongsToStrategy(input.strategyVersionId, input.strategyId, user.id);

  const { data, error } = await supabase
    .from("forward_tests")
    .update({ ...toRow(input), updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", user.id)
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return mapForwardTest(data as ForwardTestRow);
}

async function assertVersionBelongsToStrategy(versionId: string, strategyId: string, userId: string) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) throw new Error("Supabase is not configured.");

  const { data, error } = await supabase
    .from("strategy_versions")
    .select("id")
    .eq("id", versionId)
    .eq("strategy_id", strategyId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) throw new Error("Strategy version must belong to the selected strategy.");
}

function toRow(input: ForwardTestInput) {
  return {
    name: input.name,
    strategy_id: input.strategyId,
    strategy_version_id: input.strategyVersionId,
    start_date: input.startDate,
    end_date: input.endDate || null,
    target_trade_count: input.targetTradeCount,
    account_type: input.accountType,
    default_risk_percent: input.defaultRiskPercent,
    status: input.status,
    notes: input.notes
  };
}
