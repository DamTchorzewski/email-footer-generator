import { useMemo } from "react";
import { DARK_MODES, simulateDarkMode, type DarkMode } from "@/lib/simulate/dark";
import type { ClientId } from "@/state/view";
import { useView } from "@/state/view";
import { useCompiled } from "../useCompiled";
import { clientProfile } from "./clients";
import { messageDocument } from "./message";
import { SignatureFrame } from "./SignatureFrame";

const CLIENT_OF: Record<DarkMode, ClientId> = {
  off: "gmail",
  apple: "apple-mail",
  outlook: "outlook-new",
  gmail: "gmail",
};

/** The three ways clients apply dark mode, side by side: honoured CSS, partial inversion, full inversion. */
export function DarkCompare() {
  const { preview } = useCompiled();
  const show = useView((s) => s.compareDark);
  const frames = useMemo(
    () =>
      DARK_MODES.filter((m) => m.id !== "off").map((mode) => {
        const client = clientProfile(CLIENT_OF[mode.id]);
        const html = simulateDarkMode(client.transform(preview), mode.id);
        return { mode, doc: messageDocument(html, client, true, { bodyOnly: true }) };
      }),
    [preview],
  );
  if (!show) return null;
  return (
    <section aria-labelledby="dark-compare-title" className="flex flex-col gap-3">
      <h3 id="dark-compare-title" className="text-sm font-semibold">
        Dark mode in three kinds of clients
      </h3>
      <div className="grid gap-3 2xl:grid-cols-3" data-testid="dark-compare">
        {frames.map(({ mode, doc }) => (
          <figure key={mode.id} className="flex min-w-0 flex-col gap-2">
            <div className="overflow-hidden rounded-xl border border-line-strong">
              <SignatureFrame html={doc} title={`Dark mode: ${mode.label}`} />
            </div>
            <figcaption className="text-xs text-dim">
              <strong className="text-fg">{mode.label}.</strong> {mode.detail}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
