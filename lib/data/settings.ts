import { createSupabaseServerClient, requireUser } from "@/lib/supabase/server";

export type UserSettings = {
  preferredTimezone: string;
  defaultAccountType: "simulation" | "funded-demo" | "live";
  defaultRiskPercent: number;
};

export async function getUserSettings(): Promise<UserSettings> {
  const user = await requireUser();
  const supabase = await createSupabaseServerClient();

  if (!supabase) {
    return fallbackSettings();
  }

  const { data, error } = await supabase
    .from("user_settings")
    .select("preferred_timezone, default_account_type, default_risk_percent")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error || !data) {
    return fallbackSettings();
  }

  return {
    preferredTimezone: String(data.preferred_timezone ?? "UTC"),
    defaultAccountType: data.default_account_type as UserSettings["defaultAccountType"],
    defaultRiskPercent: Number(data.default_risk_percent ?? 0.5)
  };
}

function fallbackSettings(): UserSettings {
  return {
    preferredTimezone: "UTC",
    defaultAccountType: "simulation",
    defaultRiskPercent: 0.5
  };
}
