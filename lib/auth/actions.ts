"use server";

import { redirect } from "next/navigation";
import type { Route } from "next";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type AuthState = {
  error?: string;
  message?: string;
};

export async function signInAction(_state: AuthState, formData: FormData): Promise<AuthState> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { error: "Supabase environment variables are not configured." };
  }

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "/dashboard");

  if (!email || !password) {
    return { error: "Email and password are required." };
  }

  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return { error: error.message };
  }

  redirect((next.startsWith("/") ? next : "/dashboard") as Route);
}

export async function signUpAction(_state: AuthState, formData: FormData): Promise<AuthState> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { error: "Supabase environment variables are not configured." };
  }

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "/dashboard");

  if (!email || !password) {
    return { error: "Email and password are required." };
  }

  if (password.length < 6) {
    return { error: "Password must be at least 6 characters." };
  }

  const { error } = await supabase.auth.signUp({ email, password });

  if (error) {
    return { error: error.message };
  }

  redirect((next.startsWith("/") ? next : "/dashboard") as Route);
}

export async function signOutAction() {
  const supabase = await createSupabaseServerClient();
  await supabase?.auth.signOut();
  redirect("/login" as Route);
}
