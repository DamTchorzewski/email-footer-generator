import { Slider as S } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Slider({ className, ...props }: ComponentProps<typeof S.Root>) {
  return (
    <S.Root
      className={cn("relative flex h-5 w-full touch-none items-center select-none", className)}
      {...props}
    >
      <S.Track className="relative h-1.5 grow rounded-full bg-line">
        <S.Range className="absolute h-full rounded-full accent-gradient" />
      </S.Track>
      <S.Thumb
        aria-label={props["aria-label"]}
        className="block size-4 rounded-full border-2 border-violet-soft bg-white shadow"
      />
    </S.Root>
  );
}
