import {
  BookOpen,
  ChevronDown,
  Code2,
  Download,
  FileArchive,
  History,
  Link2,
  Minimize2,
} from "lucide-react";
import { DropdownMenu as M } from "radix-ui";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { shareUrl } from "@/lib/share/hash";
import { minifyHtml } from "@/lib/signature/format";
import { useStudio } from "@/state/store";
import { useTeam } from "@/state/team";
import { downloadTeamZip } from "../team/team-export";
import { useCompiled } from "../useCompiled";
import { copyText, download } from "./files";
import { GuidesDialog } from "./GuidesDialog";
import { toast } from "./toast-store";
import { VersionsDialog } from "./VersionsDialog";

const itemClass =
  "flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-fg outline-none select-none data-[disabled]:cursor-default data-[disabled]:opacity-50 data-[highlighted]:bg-raised [&_svg]:size-4 [&_svg]:text-dim";

function Item({
  icon,
  children,
  onSelect,
  disabled,
}: {
  icon: ReactNode;
  children: ReactNode;
  onSelect: () => void;
  disabled?: boolean;
}) {
  return (
    <M.Item className={itemClass} onSelect={onSelect} disabled={disabled}>
      {icon}
      {children}
    </M.Item>
  );
}

/** Every other way out of the studio, in one menu (keyboard: arrows, Enter, Escape). */
export function ExportMenu() {
  const signature = useStudio((s) => s.signature);
  const team = useTeam((s) => s.csv);
  const { document: doc, fragment } = useCompiled();
  const [minify, setMinify] = useState(false);
  const [guides, setGuides] = useState(false);
  const [versions, setVersions] = useState(false);
  const html = (h: string) => (minify ? minifyHtml(h) : h);
  const copied = (work: Promise<unknown>, ok: string) =>
    void work.then(
      () => toast(ok),
      () => toast("Copying is blocked in this browser. Use Download instead.", "bad"),
    );
  const fileName = `${(signature.person.name || "signature").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.html`;

  return (
    <>
      <M.Root>
        <M.Trigger asChild>
          <Button>
            Export <ChevronDown aria-hidden />
          </Button>
        </M.Trigger>
        <M.Portal>
          <M.Content
            align="end"
            sideOffset={6}
            className="z-50 w-64 rounded-xl border border-line-strong bg-panel p-1.5 shadow-2xl"
          >
            <Item
              icon={<Code2 aria-hidden />}
              onSelect={() => copied(copyText(html(fragment)), "HTML copied")}
            >
              Copy HTML
            </Item>
            <Item icon={<Download aria-hidden />} onSelect={() => download(fileName, html(doc))}>
              Download .html
            </Item>
            <Item
              icon={<Link2 aria-hidden />}
              onSelect={() =>
                copied(
                  copyText(shareUrl(window.location.href, signature)),
                  "Link copied: it holds the whole design",
                )
              }
            >
              Copy share link
            </Item>
            <Item
              icon={<FileArchive aria-hidden />}
              disabled={!team || team.rows.length === 0}
              onSelect={() =>
                team &&
                void downloadTeamZip(signature, team.rows).then(() => toast("ZIP downloaded"))
              }
            >
              {team ? `Team ZIP (${team.rows.length})` : "Team ZIP: load a CSV first"}
            </Item>
            <M.CheckboxItem
              className={itemClass}
              checked={minify}
              onCheckedChange={(v) => setMinify(v)}
              onSelect={(e) => e.preventDefault()}
            >
              <Minimize2 aria-hidden />
              <span className="flex-1">Smallest HTML</span>
              <M.ItemIndicator className="text-xs text-teal">on</M.ItemIndicator>
            </M.CheckboxItem>
            <M.Separator className="my-1 h-px bg-line" />
            <Item icon={<BookOpen aria-hidden />} onSelect={() => setGuides(true)}>
              How to add it to your e-mail
            </Item>
            <Item icon={<History aria-hidden />} onSelect={() => setVersions(true)}>
              Saved designs and files
            </Item>
          </M.Content>
        </M.Portal>
      </M.Root>
      <GuidesDialog open={guides} onOpenChange={setGuides} />
      {versions && <VersionsDialog onClose={() => setVersions(false)} />}
    </>
  );
}
