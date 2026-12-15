import { Download, FileSpreadsheet, FileUp, Trash2, Users } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useStudio } from "@/state/store";
import { useTeam } from "@/state/team";
import { download } from "../export/files";
import { toast } from "../export/toast-store";
import { Group } from "../studio/fields";
import { downloadTeamZip } from "./team-export";

/** Short lists, so the page has one scroll and no scroll box inside it. */
const SHOWN_PEOPLE = 12;
const SHOWN_PROBLEMS = 8;

/** Team export: a CSV of people in, a ZIP of their signatures and preview links out. All in the browser. */
export function TeamTab() {
  const { csv, fileName, setCsv, clear } = useTeam();
  const design = useStudio((s) => s.signature);
  const [busy, setBusy] = useState(false);

  const load = async (file: File) => {
    const { parseTeamCsv } = await import("@/lib/bulk/csv");
    const parsed = parseTeamCsv(await file.text());
    setCsv(file.name, parsed);
    toast(`${parsed.rows.length} ${parsed.rows.length === 1 ? "person" : "people"} loaded`);
  };

  const template = async () => {
    const { teamCsvTemplate } = await import("@/lib/bulk/csv");
    download("team-template.csv", teamCsvTemplate(), "text/csv");
  };

  const zip = async () => {
    if (!csv) return;
    setBusy(true);
    try {
      await downloadTeamZip(design, csv.rows);
      toast("ZIP downloaded");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <Group title="Signatures for the whole team">
        <ol className="flex list-decimal flex-col gap-1 pl-5 text-sm text-dim">
          <li>Design one signature: the company, colours and layout are shared.</li>
          <li>Fill in the CSV template with one person per line.</li>
          <li>Load the file and download a ZIP with everyone's signature and preview link.</li>
        </ol>
        <p className="text-xs text-faint">The file is read in your browser and never uploaded.</p>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={() => void template()}>
            <FileSpreadsheet aria-hidden /> Download CSV template
          </Button>
          <label className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-lg border border-line-strong bg-raised/60 px-3 text-xs font-medium focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-teal hover:border-violet-soft">
            <FileUp aria-hidden className="size-4" /> Load team CSV
            <input
              type="file"
              accept=".csv,text/csv"
              className="sr-only"
              data-testid="team-csv-input"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void load(file);
                e.target.value = "";
              }}
            />
          </label>
        </div>
      </Group>

      {csv && (
        <Group
          title={fileName}
          action={
            <Button size="sm" variant="ghost" onClick={clear}>
              <Trash2 aria-hidden /> Remove
            </Button>
          }
        >
          <div
            className="flex items-center gap-3 rounded-xl border border-line bg-raised/50 p-4"
            data-testid="team-summary"
          >
            <Users aria-hidden className="size-5 text-teal" />
            <p className="text-sm">
              <strong>{csv.rows.length}</strong> {csv.rows.length === 1 ? "person" : "people"} ready
              {csv.problems.length > 0 && (
                <span className="text-warn"> · {csv.problems.length} lines left out</span>
              )}
            </p>
          </div>
          {csv.problems.length > 0 && (
            <ul className="flex flex-col gap-1 text-xs text-warn">
              {csv.problems.slice(0, SHOWN_PROBLEMS).map((p) => (
                <li key={`${p.line}-${p.message}`}>
                  Line {p.line}: {p.message}
                </li>
              ))}
              {csv.problems.length > SHOWN_PROBLEMS && (
                <li>…and {csv.problems.length - SHOWN_PROBLEMS} more lines.</li>
              )}
            </ul>
          )}
          {csv.ignoredColumns.length > 0 && (
            <p className="text-xs text-faint">Columns not used: {csv.ignoredColumns.join(", ")}.</p>
          )}
          {csv.rows.length > 0 && (
            <ul className="flex flex-col divide-y divide-line rounded-xl border border-line text-sm">
              {csv.rows.slice(0, SHOWN_PEOPLE).map((r) => (
                <li key={r.line} className="flex justify-between gap-3 px-3 py-2">
                  <span className="truncate">{r.values.name}</span>
                  <span className="truncate text-dim">
                    {r.values.title ?? r.values.email ?? ""}
                  </span>
                </li>
              ))}
              {csv.rows.length > SHOWN_PEOPLE && (
                <li className="px-3 py-2 text-dim">
                  …and {csv.rows.length - SHOWN_PEOPLE} more, all in the ZIP.
                </li>
              )}
            </ul>
          )}
          <Button
            variant="primary"
            disabled={busy || csv.rows.length === 0}
            onClick={() => void zip()}
          >
            <Download aria-hidden /> Download ZIP ({csv.rows.length})
          </Button>
        </Group>
      )}
    </div>
  );
}
