import { ToggleGroup as T } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function ToggleGroup({ className, ...props }: ComponentProps<typeof T.Root>) {
  return (
    <T.Root
      className={cn(
        "inline-flex flex-wrap gap-1 rounded-lg border border-line bg-bg/60 p-1",
        className,
      )}
      {...props}
    />
  );
}

export function ToggleItem({ className, ...props }: ComponentProps<typeof T.Item>) {
  return (
    <T.Item
      className={cn(
        "inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-dim transition-colors hover:text-fg data-[state=on]:bg-raised data-[state=on]:text-fg data-[state=on]:ring-1 data-[state=on]:ring-violet-soft/60 [&_svg]:size-3.5",
        className,
      )}
      {...props}
    />
  );
}
