import { useEffect } from "react";
import { signatureFromHash } from "@/lib/share/hash";
import { useStudio } from "@/state/store";

/**
 * Opens a shared design from the link (`#s=…`), then clears the hash so a reload keeps later edits; and binds
 * Ctrl+Z / Ctrl+Shift+Z (Cmd on a Mac) to the design's undo history outside text boxes, which keep their own.
 */
export function useStartup(): void {
  useEffect(() => {
    const open = () => {
      const shared = signatureFromHash(window.location.hash);
      if (!shared) return;
      useStudio.getState().replace(shared);
      useStudio.temporal.getState().clear();
      history.replaceState(null, "", window.location.pathname + window.location.search);
    };
    open();
    window.addEventListener("hashchange", open);

    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable]")) return;
      const key = e.key.toLowerCase();
      const { undo, redo } = useStudio.temporal.getState();
      if (key === "z" && !e.shiftKey) undo();
      else if ((key === "z" && e.shiftKey) || key === "y") redo();
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("hashchange", open);
      window.removeEventListener("keydown", onKey);
    };
  }, []);
}
