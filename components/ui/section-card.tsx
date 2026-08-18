import type { ReactNode } from "react";

export function SectionCard({
  title,
  description,
  children,
  action
}: {
  title?: string;
  description?: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <section className="rounded-lg border border-white/8 bg-surface-900">
      {title || description || action ? (
        <div className="flex items-start justify-between gap-4 border-b border-white/8 px-4 py-3">
          <div>
            {title ? <h2 className="text-sm font-semibold text-slate-100">{title}</h2> : null}
            {description ? <p className="mt-1 text-xs text-slate-500">{description}</p> : null}
          </div>
          {action}
        </div>
      ) : null}
      <div className="p-4">{children}</div>
    </section>
  );
}
