import { Tabs as T } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const Tabs = T.Root;

export function TabsList({ className, ...props }: ComponentProps<typeof T.List>) {
  return (
    <T.List
      className={cn(
        // Tighter tabs on a phone so the five sections fit one row (the page has no inner scroll boxes).
        "flex flex-wrap border-b border-line sm:gap-x-1",
        className,
      )}
      {...props}
    />
  );
}

export function TabsTrigger({ className, ...props }: ComponentProps<typeof T.Trigger>) {
  return (
    <T.Trigger
      className={cn(
        "-mb-px border-b-2 border-transparent px-2 py-2.5 text-[0.8125rem] font-medium whitespace-nowrap text-dim transition-colors hover:text-fg data-[state=active]:border-violet-soft data-[state=active]:text-fg sm:px-3 sm:text-sm",
        className,
      )}
      {...props}
    />
  );
}

export function TabsContent({ className, ...props }: ComponentProps<typeof T.Content>) {
  return <T.Content className={cn("focus-visible:outline-none", className)} {...props} />;
}
