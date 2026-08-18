"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Bell, Command, LogOut, Search } from "lucide-react";
import { Sidebar } from "@/components/layout/sidebar";
import { signOutAction } from "@/lib/auth/actions";

export function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const isAuthPage = pathname === "/login";

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "n") {
        event.preventDefault();
        if (!isAuthPage) {
          router.push("/trades/new");
        }
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isAuthPage, router]);

  if (isAuthPage) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-surface-950 text-slate-100">
      <Sidebar />
      <div className="pl-[278px]">
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-white/8 bg-surface-950/88 px-6 backdrop-blur">
          <div className="flex h-9 w-[420px] items-center gap-3 rounded-md border border-white/8 bg-surface-900 px-3 text-sm text-slate-500">
            <Search className="h-4 w-4" />
            <span>Search trades, setups, notes, tags</span>
            <kbd className="ml-auto rounded border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
              /
            </kbd>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              className="flex h-9 w-9 items-center justify-center rounded-md border border-white/8 bg-surface-900 text-slate-400 transition hover:text-slate-100"
              aria-label="Open command menu"
              title="Command menu"
            >
              <Command className="h-4 w-4" />
            </button>
            <button
              type="button"
              className="flex h-9 w-9 items-center justify-center rounded-md border border-white/8 bg-surface-900 text-slate-400 transition hover:text-slate-100"
              aria-label="Notifications"
              title="Notifications"
            >
              <Bell className="h-4 w-4" />
            </button>
            <div className="h-9 rounded-md border border-white/8 bg-surface-900 px-3 py-2 text-xs text-slate-400">
              Simulation
            </div>
            <form action={signOutAction}>
              <button
                type="submit"
                className="flex h-9 w-9 items-center justify-center rounded-md border border-white/8 bg-surface-900 text-slate-400 transition hover:text-slate-100"
                aria-label="Sign out"
                title="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </form>
          </div>
        </header>

        <main className="min-h-[calc(100vh-4rem)] px-6 py-6">{children}</main>
      </div>
    </div>
  );
}
