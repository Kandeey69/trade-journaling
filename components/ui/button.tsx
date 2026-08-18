import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cx } from "@/lib/utils/format";

type ButtonVariant = "primary" | "secondary" | "ghost";

export function Button({
  children,
  variant = "secondary",
  className,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  children: ReactNode;
}) {
  return (
    <button
      type={type}
      className={cx(
        "inline-flex h-9 items-center justify-center gap-2 rounded-md px-3 text-sm font-medium transition",
        variant === "primary" && "bg-cyan-300 text-surface-950 hover:bg-cyan-200",
        variant === "secondary" && "border border-white/10 bg-white/5 text-slate-100 hover:bg-white/8",
        variant === "ghost" && "text-slate-400 hover:bg-white/5 hover:text-slate-100",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
