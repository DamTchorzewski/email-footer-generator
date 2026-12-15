import { Check } from "lucide-react";
import { useRef, type KeyboardEvent } from "react";
import { PALETTES } from "@/lib/signature/palettes";
import { cn } from "@/lib/utils";
import { useStudio } from "@/state/store";

const Swatches = ({ colors }: { colors: string[] }) => (
  <span className="flex -space-x-1.5" aria-hidden>
    {colors.map((c, i) => (
      <span
        key={i}
        className="size-5 rounded-full border-2 border-panel"
        style={{ background: c }}
      />
    ))}
  </span>
);

/** Ready palettes as a radio group (arrow keys move, like native radios), plus "Custom" for colours picked by hand. */
export function PalettePicker() {
  const current = useStudio((s) => s.signature.style.palette);
  const style = useStudio((s) => s.signature.style);
  const setPalette = useStudio((s) => s.setPalette);
  const group = useRef<HTMLDivElement>(null);
  const known = PALETTES.some((p) => p.id === current);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"].includes(e.key)) return;
    e.preventDefault();
    const ids = PALETTES.map((p) => p.id as string);
    const i = Math.max(0, ids.indexOf(current));
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
    const next = ids[(i + step + ids.length) % ids.length] ?? ids[0] ?? "";
    setPalette(next);
    group.current?.querySelector<HTMLElement>(`[data-palette="${next}"]`)?.focus();
  };

  return (
    <div
      ref={group}
      role="radiogroup"
      aria-label="Colour palette"
      className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2"
      onKeyDown={onKey}
      data-testid="palettes"
    >
      {PALETTES.map((p) => {
        const active = p.id === current;
        return (
          <button
            key={p.id}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active || (!known && p === PALETTES[0]) ? 0 : -1}
            data-palette={p.id}
            onClick={() => setPalette(p.id)}
            className={cn(
              "flex items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-[13px] transition-colors",
              active
                ? "border-violet-soft bg-violet/10 ring-1 ring-violet-soft/50"
                : "border-line bg-raised/40 hover:border-line-strong",
            )}
          >
            <Swatches colors={[p.light.primary, p.light.link, p.dark.primary]} />
            <span className="min-w-0 flex-1 truncate">{p.label}</span>
            {active && <Check aria-hidden className="size-4 text-teal" />}
          </button>
        );
      })}
      <div
        className={cn(
          "flex items-center gap-2.5 rounded-lg border px-3 py-2 text-[13px]",
          known ? "border-dashed border-line text-dim" : "border-violet-soft bg-violet/10",
        )}
      >
        <Swatches colors={[style.primary, style.link, style.text]} />
        <span className="flex-1">{known ? "Custom: edit below" : "Custom colours"}</span>
      </div>
    </div>
  );
}
