import {
  AlertTriangle,
  Check,
  Code2,
  Copy,
  Download,
  FileArchive,
  Info,
  Link2,
  XCircle,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { GMAIL_CLIP_BYTES, kb, lintHtml, type LintIssue, type LintLevel } from "@/lib/lint/lint";
import { shareUrl } from "@/lib/share/hash";
import { minifyHtml } from "@/lib/signature/format";
import { cn } from "@/lib/utils";
import { useStudio } from "@/state/store";
import { useTeam } from "@/state/team";
import { downloadTeamZip } from "../team/team-export";
import { useCompiled } from "../useCompiled";
import { copyRich, copyText, download } from "./files";
import { GuidesDialog } from "./GuidesDialog";
import { toast } from "./toast-store";
import { VersionsDialog } from "./VersionsDialog";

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
    <li className="flex items-center gap-2 text-sm">
      <Check aria-hidden className="size-4 shrink-0 text-ok" />
      {children}
    </li>
  );
}

function Issue({ issue }: { issue: LintIssue }) {
  const Icon = LEVEL_ICON[issue.level];
  return (
    <li className="flex gap-2 text-sm">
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

/** The compatibility linter and every way out: copy, raw HTML, a file, a link, the team ZIP. */
export function LinterCard() {
  const signature = useStudio((s) => s.signature);
  const team = useTeam((s) => s.csv);
  const { document: doc, fragment, text } = useCompiled();
  const [minify, setMinify] = useState(false);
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
      className="relative overflow-hidden rounded-2xl border border-teal/30 bg-gradient-to-br from-teal/[0.07] via-panel to-violet/[0.08] p-5 shadow-[0_0_40px_-12px] shadow-teal/30"
    >
      <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <h2
            id="linter-title"
            className="w-fit rounded-full border border-teal/40 bg-teal/10 px-3 py-1 text-[11px] font-semibold tracking-[0.12em] text-teal uppercase"
          >
            Compatibility check
          </h2>
          <div className="flex flex-col gap-1.5" data-testid="size-meter">
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span>
                HTML size: <strong className="font-mono">{kb(report.bytes)}</strong> of Gmail's 102
                KB
              </span>
              <span className={cn("text-xs", pct > 25 ? "text-warn" : "text-ok")}>
                {pct > 25 ? "Leaves little room" : "Safe from clipping"}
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
          <ul className="grid gap-x-6 gap-y-1.5 sm:grid-cols-2" data-testid="lint-results">
            {!has("gmail-clip") && <Passed>Gmail will not clip it</Passed>}
            {!wordIssues && <Passed>Safe for Outlook Classic (Word)</Passed>}
            {signature.dark.enabled && <Passed>Dark-mode colours included</Passed>}
            {!has("base64-image") && !has("svg") && <Passed>Images are hosted links</Passed>}
            {problems.map((i) => (
              <Issue key={i.id} issue={i} />
            ))}
          </ul>
          {notes.length > 0 && (
            <details className="text-sm text-dim">
              <summary className="cursor-pointer text-xs">
                {notes.length} {notes.length === 1 ? "note" : "notes"} for specific clients
              </summary>
              <ul className="mt-2 flex flex-col gap-1.5">
                {notes.map((i) => (
                  <Issue key={i.id} issue={i} />
                ))}
              </ul>
            </details>
          )}
        </div>

        <div className="flex flex-col gap-2 xl:w-80">
          <Button
            variant="primary"
            size="lg"
            onClick={() =>
              run(copyRich(fragment, text), "Signature copied: paste it into your e-mail settings")
            }
          >
            <Copy aria-hidden /> Copy signature
          </Button>
          <div className="grid grid-cols-2 gap-2">
            <Button
              size="sm"
              onClick={() => run(copyText(minify ? minifyHtml(fragment) : fragment), "HTML copied")}
            >
              <Code2 aria-hidden /> Copy HTML
            </Button>
            <Button
              size="sm"
              onClick={() =>
                download(
                  `${(signature.person.name || "signature").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.html`,
                  minify ? minifyHtml(doc) : doc,
                )
              }
            >
              <Download aria-hidden /> Download .html
            </Button>
            <Button
              size="sm"
              onClick={() =>
                run(
                  copyText(shareUrl(window.location.href, signature)),
                  "Link copied: it holds the whole design",
                )
              }
            >
              <Link2 aria-hidden /> Copy share link
            </Button>
            <Button
              size="sm"
              disabled={!team || team.rows.length === 0}
              title={team ? undefined : "Load a team CSV in the Team CSV tab first"}
              onClick={() =>
                team &&
                void downloadTeamZip(signature, team.rows).then(() => toast("ZIP downloaded"))
              }
            >
              <FileArchive aria-hidden /> ZIP{team ? ` (${team.rows.length})` : ""}
            </Button>
          </div>
          <label className="flex items-center justify-between gap-2 text-xs text-dim">
            Smallest HTML (no line breaks)
            <Switch checked={minify} onCheckedChange={setMinify} />
          </label>
          <div className="flex flex-wrap gap-1">
            <GuidesDialog />
            <VersionsDialog />
          </div>
        </div>
      </div>
    </section>
  );
}
