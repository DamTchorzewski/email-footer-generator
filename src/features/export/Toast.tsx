import { cn } from "@/lib/utils";
import { useToast } from "./toast-store";

export function Toast() {
  const { message, tone } = useToast();
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "pointer-events-none fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full border px-4 py-2 text-sm shadow-xl transition-opacity",
        message ? "opacity-100" : "opacity-0",
        tone === "bad" ? "border-bad/50 bg-panel text-bad" : "border-teal/40 bg-panel text-fg",
      )}
    >
      {message}
    </div>
  );
}
