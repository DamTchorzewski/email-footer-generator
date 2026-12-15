import { AlertTriangle, Check, Copy, Info, XCircle } from "lucide-react";
import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { GMAIL_CLIP_BYTES, kb, lintHtml, type LintIssue, type LintLevel } from "@/lib/lint/lint";
import { cn } from "@/lib/utils";
import { useStudio } from "@/state/store";
import { useCompiled } from "../useCompiled";
import { ExportMenu } from "./ExportMenu";
import { copyRich } from "./files";
import { toast } from "./toast-store";

const CLIENT_NAMES: Record<string, string> = {
  gmail: "Gmail",
  "outlook-classic": "Outlook Classic",
  "outlook-new": "Outlook New",
  "apple-mail": "Apple Mail",
  all: "All clients",
};

const LEVEL_ICON: Record<LintLevel, typeof XCircle> = {
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
};
const LEVEL_CLASS: Record<LintLevel, string> = {
  error: "text-bad",
  warning: "text-warn",
  info: "text-dim",
};

function Passed({ children }: { children: string }) {
  return (
    <li className="flex items-center gap-2">
      <Check aria-hidden className="size-4 shrink-0 text-ok" />
      {children}
    </li>
  );
}

function Issue({ issue }: { issue: LintIssue }) {
  const Icon = LEVEL_ICON[issue.level];
  return (
    <li className="flex gap-2">
      <Icon aria-hidden className={cn("mt-0.5 size-4 shrink-0", LEVEL_CLASS[issue.level])} />
      <span>
        <span className="sr-only">{issue.level}: </span>
        {issue.message}{" "}
        <span className="text-xs whitespace-nowrap text-faint">
          {issue.clients.map((c) => CLIENT_NAMES[c] ?? c).join(", ")}
        </span>
      </span>
    </li>
  );
}

/** The compatibility linter, the main copy button and the export menu. */
export function LinterCard() {
  const signature = useStudio((s) => s.signature);
  const { fragment, text } = useCompiled();
  const report = useMemo(() => lintHtml(fragment), [fragment]);
  const problems = report.issues.filter((i) => i.level !== "info");
  const notes = report.issues.filter((i) => i.level === "info");
  const has = (id: string) => report.issues.some((i) => i.id === id);
  const wordIssues = report.issues.some((i) => i.id.startsWith("word-") && i.level !== "info");
  const pct = Math.min(100, Math.max(1, (report.bytes / GMAIL_CLIP_BYTES) * 100));

  const run = (work: Promise<unknown>, ok: string) =>
    void work.then(
      () => toast(ok),
      () => toast("Copying is blocked in this browser. Use Download instead.", "bad"),
    );

  return (
    <section
      aria-labelledby="linter-title"
      className="relative flex flex-col gap-3 overflow-hidden rounded-2xl border border-teal/30 bg-gradient-to-br from-teal/[0.07] via-panel to-violet/[0.08] p-4 shadow-[0_0_40px_-12px] shadow-teal/30"
    >
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <div className="flex min-w-56 flex-1 flex-col gap-1.5" data-testid="size-meter">
          <h2
            id="linter-title"
            className="text-[11px] font-semibold tracking-[0.12em] text-teal uppercase"
          >
            Compatibility check
          </h2>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span>
              HTML size: <strong className="font-mono">{kb(report.bytes)}</strong> of Gmail's 102 KB
            </span>
          </div>
          <div
            className="h-1.5 overflow-hidden rounded-full bg-line"
            role="meter"
            aria-label="Share of Gmail's clipping limit"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(pct)}
          >
            <div className="h-full rounded-full accent-gradient" style={{ width: `${pct}%` }} />
          </div>
        </div>
        <Button
          variant="primary"
          onClick={() =>
            run(copyRich(fragment, text), "Signature copied: paste it into your e-mail settings")
          }
        >
          <Copy aria-hidden /> Copy signature
        </Button>
        <ExportMenu />
      </div>

      <ul className="flex flex-wrap gap-x-5 gap-y-1 text-[13px]" data-testid="lint-results">
        {!has("gmail-clip") && <Passed>Gmail will not clip it</Passed>}
        {!wordIssues && <Passed>Safe for Outlook Classic (Word)</Passed>}
        {signature.dark.enabled && <Passed>Dark-mode colours included</Passed>}
        {!has("base64-image") && !has("svg") && <Passed>Images are hosted links</Passed>}
        {problems.map((i) => (
          <Issue key={i.id} issue={i} />
        ))}
        {notes.length > 0 && (
          <li className="basis-full text-dim">
            <details>
              <summary className="cursor-pointer text-xs">
                {notes.length} {notes.length === 1 ? "note" : "notes"} for specific clients
              </summary>
              <ul className="mt-2 flex flex-col gap-1.5">
                {notes.map((i) => (
                  <Issue key={i.id} issue={i} />
                ))}
              </ul>
            </details>
          </li>
        )}
      </ul>
    </section>
  );
}
