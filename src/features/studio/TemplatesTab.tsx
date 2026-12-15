import { useMemo } from "react";
import { cn } from "@/lib/utils";
import { useStudio } from "@/state/store";
import { useCompiled } from "../useCompiled";
import { TEMPLATES } from "./templates";

const THUMB_SCALE = 0.42;

/**
 * A small live picture of a layout with the current details. The compiler escapes every value, so its HTML is safe
 * to put in the page; the dark-mode <style> is left out, as Gmail does.
 */
function Thumbnail({ template }: { template: (typeof TEMPLATES)[number]["id"] }) {
  const signature = useStudio((s) => s.signature);
  const withTemplate = useMemo(() => ({ ...signature, template }), [signature, template]);
  const { preview } = useCompiled(withTemplate);
  const html = useMemo(() => preview.replace(/<style[\s\S]*?<\/style>/gi, ""), [preview]);
  return (
    <div
      aria-hidden
      inert
      className="pointer-events-none h-28 overflow-hidden rounded-lg bg-white p-3"
    >
      <div
        style={{
          width: `${100 / THUMB_SCALE}%`,
          transform: `scale(${THUMB_SCALE})`,
          transformOrigin: "0 0",
        }}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  );
}

export function TemplatesTab() {
  const current = useStudio((s) => s.signature.template);
  const setTemplate = useStudio((s) => s.setTemplate);
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-dim">
        Six layouts built from plain tables, so they hold together in Outlook and on phones.
      </p>
      <div role="radiogroup" aria-label="Layout" className="grid grid-cols-2 gap-3">
        {TEMPLATES.map((t) => {
          const active = t.id === current;
          return (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setTemplate(t.id)}
              className={cn(
                "group flex flex-col gap-2 rounded-xl border p-2 text-left transition-colors",
                active
                  ? "border-violet-soft bg-violet/10 ring-1 ring-violet-soft/50"
                  : "border-line bg-raised/40 hover:border-line-strong",
              )}
            >
              <Thumbnail template={t.id} />
              <span className="px-1 text-sm font-medium text-fg">{t.label}</span>
              <span className="px-1 pb-1 text-xs text-dim">{t.detail}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
