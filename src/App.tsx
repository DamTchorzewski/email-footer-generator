import { LinterCard } from "./features/export/LinterCard";
import { Toast } from "./features/export/Toast";
import { Simulator } from "./features/simulator/Simulator";
import { Header } from "./features/studio/Header";
import { StudioPanel } from "./features/studio/StudioPanel";
import { useStartup } from "./features/useStartup";
import { PRODUCT_NAME, PRODUCT_TAGLINE } from "./config/product";

export function App() {
  useStartup();
  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <h1 className="sr-only">
        {PRODUCT_NAME}: {PRODUCT_TAGLINE}
      </h1>
      <main
        id="main"
        className="mx-auto grid w-full max-w-[1680px] flex-1 gap-8 p-4 lg:grid-cols-[minmax(360px,440px)_minmax(0,1fr)] lg:gap-0 lg:p-0"
      >
        <div className="min-w-0 lg:border-r lg:border-line lg:p-6">
          <StudioPanel />
        </div>
        <div className="flex min-w-0 flex-col gap-6 lg:p-6">
          <LinterCard />
          <Simulator />
        </div>
      </main>
      <footer className="border-t border-line px-4 py-4 text-center text-xs text-faint">
        {PRODUCT_NAME} is free and open source (MIT) by DamReboot. Your details stay in this
        browser.
      </footer>
      <Toast />
    </div>
  );
}
