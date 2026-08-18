import { createSupabaseServerClient, requireUser } from "@/lib/supabase/server";
import { mapSetup, type SetupRow } from "@/lib/data/mappers";
import type { Setup } from "@/types/domain";

export async function getSetups(strategyId?: string): Promise<Setup[]> {
  const user = await requireUser();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  let query = supabase
    .from("setups")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (strategyId) {
    query = query.eq("strategy_id", strategyId);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return ((data ?? []) as SetupRow[]).map(mapSetup);
}

export async function createSetup(input: {
  strategyId: string;
  name: string;
  description: string;
  checklist: string[];
  active: boolean;
}) {
  const user = await requireUser();
  const supabase = await createSupabaseServerClient();
  if (!supabase) throw new Error("Supabase is not configured.");

  const { data, error } = await supabase
    .from("setups")
    .insert({
      user_id: user.id,
      strategy_id: input.strategyId,
      name: input.name,
      description: input.description,
      checklist: input.checklist,
      active: input.active
    })
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return mapSetup(data as SetupRow);
}
