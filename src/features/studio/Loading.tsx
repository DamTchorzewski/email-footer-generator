import { Suspense, type ReactNode } from "react";

/** The fallback while a studio section's code loads. */
export function Loading({ children }: { children: ReactNode }) {
  return <Suspense fallback={<p className="text-sm text-dim">Loading…</p>}>{children}</Suspense>;
}
