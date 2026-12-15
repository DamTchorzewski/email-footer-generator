import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const fieldClass =
  "h-9 w-full rounded-lg border border-line bg-bg/70 px-3 text-sm text-fg placeholder:text-faint transition-colors hover:border-line-strong focus-visible:border-violet-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet/40 aria-invalid:border-bad";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(fieldClass, className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea className={cn(fieldClass, "h-auto min-h-20 py-2", className)} {...props} />;
}

export function Label({ className, ...props }: ComponentProps<"label">) {
  return <label className={cn("text-xs font-medium text-dim", className)} {...props} />;
}
