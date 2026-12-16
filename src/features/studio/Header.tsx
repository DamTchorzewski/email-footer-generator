import { GitFork, Redo2, RotateCcw, Undo2, Users } from "lucide-react";
import { useStore } from "zustand";
import { Button } from "@/components/ui/button";
import { PRODUCT_NAME, REPO_URL } from "@/config/product";
import { useStudio } from "@/state/store";
import { useTeam } from "@/state/team";

export function Header() {
  const reset = useStudio((s) => s.reset);
  const canUndo = useStore(useStudio.temporal, (s) => s.pastStates.length > 0);
  const canRedo = useStore(useStudio.temporal, (s) => s.futureStates.length > 0);
  const { undo, redo } = useStudio.temporal.getState();
  const people = useTeam((s) => s.csv?.rows.length ?? 0);

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg/85 backdrop-blur">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:rounded-md focus:bg-raised focus:px-3 focus:py-2"
      >
        Skip to the studio
      </a>
      <div className="mx-auto flex h-16 max-w-[1680px] items-center gap-3 px-4 lg:px-6">
        <img src="/favicon.svg" alt="" width={30} height={30} />
        <span className="text-lg font-semibold tracking-tight">{PRODUCT_NAME}</span>
        <span className="hidden rounded-full border border-line-strong px-2.5 py-0.5 font-mono text-[11px] text-dim md:inline">
          v{__APP_VERSION__} · open source · runs in your browser
        </span>
        {people ? (
          <span className="ml-auto hidden items-center gap-2 rounded-full border border-teal/40 bg-teal/10 px-3 py-1 text-xs font-medium text-fg md:inline-flex">
            <Users aria-hidden className="size-3.5 text-teal" />
            Team CSV: {people} {people === 1 ? "person" : "people"} loaded
          </span>
        ) : null}
        <div
          className={
            people ? "ml-auto flex items-center gap-1 md:ml-2" : "ml-auto flex items-center gap-1"
          }
        >
          <Button
            size="icon"
            variant="ghost"
            aria-label="Undo"
            title="Undo (Ctrl+Z)"
            disabled={!canUndo}
            onClick={() => undo()}
          >
            <Undo2 aria-hidden />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            aria-label="Redo"
            title="Redo (Ctrl+Shift+Z)"
            disabled={!canRedo}
            onClick={() => redo()}
          >
            <Redo2 aria-hidden />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={reset}
            aria-label="Start over"
            title="Go back to the sample signature"
          >
            <RotateCcw aria-hidden /> <span className="hidden sm:inline">Start over</span>
          </Button>
          <Button size="sm" variant="outline" asChild>
            <a href={REPO_URL} aria-label="Source code on GitHub">
              <GitFork aria-hidden /> <span className="hidden sm:inline">GitHub</span>
            </a>
          </Button>
        </div>
      </div>
    </header>
  );
}
