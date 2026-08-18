"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CandlestickChart } from "lucide-react";
import { navigation } from "@/components/layout/nav-items";
import { cx } from "@/lib/utils/format";

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-20 flex w-[278px] flex-col border-r border-white/8 bg-surface-950/95 px-3 py-4 shadow-workstation">
      <Link href="/dashboard" className="mb-6 flex items-center gap-3 rounded-md px-3 py-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-md border border-cyan-300/20 bg-cyan-300/10 text-cyan-200">
          <CandlestickChart className="h-5 w-5" />
        </span>
        <span>
          <span className="block text-sm font-semibold tracking-wide text-slate-100">Forward Lab</span>
          <span className="block text-xs text-slate-500">Strategy testing journal</span>
        </span>
      </Link>

      <nav className="scrollbar-thin flex-1 space-y-5 overflow-y-auto">
        {navigation.map((section) => {
          if ("href" in section) {
            const Icon = section.icon;
            const active = pathname === section.href || pathname.startsWith(`${section.href}/`);
            return (
              <Link
                key={section.label}
                href={section.href}
                className={cx(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition",
                  active ? "bg-cyan-300/10 text-cyan-100" : "text-slate-400 hover:bg-white/5 hover:text-slate-100"
                )}
              >
                <Icon className="h-4 w-4" />
                {section.label}
              </Link>
            );
          }

          return (
            <div key={section.label}>
              <div className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-600">
                {section.label}
              </div>
              <div className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cx(
                        "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition",
                        active
                          ? "bg-white/8 text-slate-100"
                          : "text-slate-500 hover:bg-white/5 hover:text-slate-200"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      <div className="mt-4 rounded-md border border-white/8 bg-surface-900 p-3">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>Shortcut</span>
          <kbd className="rounded border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
            Ctrl/Cmd N
          </kbd>
        </div>
        <p className="mt-2 text-xs leading-5 text-slate-400">Jump straight into logging the next setup.</p>
      </div>
    </aside>
  );
}
