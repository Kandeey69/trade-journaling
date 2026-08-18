"use client";

import { useActionState, useState } from "react";
import { CandlestickChart, LogIn, UserPlus } from "lucide-react";
import { signInAction, signUpAction, type AuthState } from "@/lib/auth/actions";

export function LoginForm({ next }: { next: string }) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [signInState, signInFormAction, signInPending] = useActionState<AuthState, FormData>(signInAction, {});
  const [signUpState, signUpFormAction, signUpPending] = useActionState<AuthState, FormData>(signUpAction, {});
  const state = mode === "signin" ? signInState : signUpState;
  const pending = mode === "signin" ? signInPending : signUpPending;

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-950 px-6 text-slate-100">
      <div className="w-full max-w-[430px] rounded-lg border border-white/8 bg-surface-900 p-6 shadow-workstation">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-md border border-cyan-300/20 bg-cyan-300/10 text-cyan-200">
            <CandlestickChart className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-lg font-semibold text-slate-50">Forward Lab</h1>
            <p className="text-xs text-slate-500">Sign in to your trading research workspace</p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-2 rounded-md bg-surface-950 p-1">
          <button
            type="button"
            onClick={() => setMode("signin")}
            className={`h-9 rounded text-sm font-medium ${mode === "signin" ? "bg-white/8 text-slate-100" : "text-slate-500"}`}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => setMode("signup")}
            className={`h-9 rounded text-sm font-medium ${mode === "signup" ? "bg-white/8 text-slate-100" : "text-slate-500"}`}
          >
            Sign up
          </button>
        </div>

        <form action={mode === "signin" ? signInFormAction : signUpFormAction} className="mt-5 space-y-4">
          <input type="hidden" name="next" value={next} />
          <label className="block">
            <span className="text-xs text-slate-500">Email</span>
            <input
              name="email"
              type="email"
              autoComplete="email"
              required
              className="mt-1 h-10 w-full rounded-md border border-white/8 bg-surface-950 px-3 text-sm text-slate-200 outline-none focus:border-cyan-300/40"
            />
          </label>
          <label className="block">
            <span className="text-xs text-slate-500">Password</span>
            <input
              name="password"
              type="password"
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              required
              minLength={6}
              className="mt-1 h-10 w-full rounded-md border border-white/8 bg-surface-950 px-3 text-sm text-slate-200 outline-none focus:border-cyan-300/40"
            />
          </label>

          {state.error ? (
            <div className="rounded-md border border-red-400/20 bg-red-400/10 px-3 py-2 text-sm text-red-200">
              {state.error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={pending}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-cyan-300 px-3 text-sm font-semibold text-surface-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {mode === "signin" ? <LogIn className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
            {pending ? "Working..." : mode === "signin" ? "Sign in" : "Create account"}
          </button>
        </form>
      </div>
    </div>
  );
}
