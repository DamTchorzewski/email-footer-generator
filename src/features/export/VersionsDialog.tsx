import { FileDown, FileUp, History, RotateCcw, Save, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Input, Label } from "@/components/ui/input";
import { fromConfigJson, toConfigJson } from "@/lib/share/config-file";
import { addVersion, loadVersions, saveVersions, type SavedVersion } from "@/lib/share/versions";
import { useStudio } from "@/state/store";
import { download } from "./files";
import { toast } from "./toast-store";

/** Saved designs in this browser, plus the JSON file to move a design to another computer. */
export function VersionsDialog() {
  const signature = useStudio((s) => s.signature);
  const replace = useStudio((s) => s.replace);
  const [list, setList] = useState<SavedVersion[]>(() => loadVersions(localStorage));
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const update = (next: SavedVersion[]) => {
    setList(next);
    saveVersions(localStorage, next);
  };

  return (
    <Dialog onOpenChange={(open) => open && setList(loadVersions(localStorage))}>
      <DialogTrigger asChild>
        <Button size="sm" variant="ghost">
          <History aria-hidden /> Saved designs
        </Button>
      </DialogTrigger>
      <DialogContent title="Saved designs" description="Kept in this browser only.">
        <form
          className="flex items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            update(addVersion(list, name, signature, new Date(), crypto.randomUUID()));
            setName("");
            toast("Design saved");
          }}
        >
          <div className="flex flex-1 flex-col gap-1.5">
            <Label htmlFor="version-name">Name</Label>
            <Input
              id="version-name"
              value={name}
              placeholder={signature.person.name || "My signature"}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <Button type="submit" variant="primary">
            <Save aria-hidden /> Save
          </Button>
        </form>

        {list.length === 0 ? (
          <p className="mt-4 text-sm text-dim">Nothing saved yet.</p>
        ) : (
          <ul className="mt-4 flex flex-col divide-y divide-line rounded-xl border border-line">
            {list.map((v) => (
              <li key={v.id} className="flex items-center gap-2 px-3 py-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm">{v.name}</p>
                  <p className="text-xs text-dim">{new Date(v.savedAt).toLocaleString()}</p>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    replace(v.signature);
                    toast(`Opened "${v.name}"`);
                  }}
                >
                  <RotateCcw aria-hidden /> Open
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label={`Delete ${v.name}`}
                  onClick={() => update(list.filter((x) => x.id !== v.id))}
                >
                  <Trash2 aria-hidden />
                </Button>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-6 flex flex-col gap-2 border-t border-line pt-4">
          <p className="text-sm font-semibold">Move to another computer</p>
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              onClick={() =>
                download("signature.json", toConfigJson(signature), "application/json")
              }
            >
              <FileDown aria-hidden /> Export as file
            </Button>
            <label className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-lg border border-line-strong bg-raised/60 px-3 text-xs font-medium focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-teal hover:border-violet-soft">
              <FileUp aria-hidden className="size-4" /> Import a file
              <input
                type="file"
                accept=".json,application/json"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (!file) return;
                  void file.text().then((text) => {
                    const result = fromConfigJson(text);
                    if (result.ok) {
                      replace(result.signature);
                      setError("");
                      toast("Design imported");
                    } else setError(result.error);
                  });
                }}
              />
            </label>
          </div>
          {error && (
            <p role="alert" className="text-sm text-bad">
              {error}
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
