import { useRef } from "react";
import { PRODUCT_NAME, PRODUCT_TAGLINE } from "./config/product";
import { LinterCard } from "./features/export/LinterCard";
import { Toast } from "./features/export/Toast";
import { Simulator } from "./features/simulator/Simulator";
import { Header } from "./features/studio/Header";
import { StudioTabs } from "./features/studio/StudioPanel";
import { useMedia, WIDE } from "./features/useMedia";
import { useStartup } from "./features/useStartup";
import { useStickyTop } from "./features/useStickyTop";

/**
 * Wide screens: the studio (its sections as tabs) | the preview pinned on the right, split by a line. Narrower
 * screens: the same tabs above (or beside) the preview. No scroll area inside a column.
 */
export function App() {
  useStartup();
  const wide = useMedia(WIDE);
  const right = useRef<HTMLDivElement>(null);
  const top = useStickyTop(right);

  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <h1 className="sr-only">
        {PRODUCT_NAME}: {PRODUCT_TAGLINE}
      </h1>
      {wide ? (
        <main
          id="main"
          className="mx-auto grid w-full max-w-[1680px] flex-1 grid-cols-[minmax(0,46rem)_minmax(0,1fr)] items-stretch"
        >
          <div className="min-w-0 border-r border-line px-8 py-7">
            <StudioTabs />
          </div>
          <div
            ref={right}
            className="sticky flex min-w-0 flex-col gap-5 self-start px-8 py-7"
            style={{ top }}
          >
            <h2 className="text-lg font-semibold tracking-tight">Live preview and compatibility</h2>
            <LinterCard />
            <Simulator />
          </div>
        </main>
      ) : (
        <main
          id="main"
          className="mx-auto grid w-full max-w-[1680px] flex-1 gap-8 p-4 lg:grid-cols-[minmax(360px,440px)_minmax(0,1fr)] lg:gap-0 lg:p-0"
        >
          <div className="min-w-0 lg:border-r lg:border-line lg:p-6">
            <StudioTabs />
          </div>
          <div className="flex min-w-0 flex-col gap-6 lg:p-6">
            <LinterCard />
            <Simulator />
          </div>
        </main>
      )}
      <footer className="border-t border-line px-4 py-4 text-center text-xs text-faint">
        {PRODUCT_NAME} is free and open source (MIT) by DamReboot. Your details stay in this
        browser.
      </footer>
      <Toast />
    </div>
  );
}
