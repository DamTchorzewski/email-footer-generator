import { PRODUCT_NAME, REPO_URL } from "@/config/product";

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg/85 backdrop-blur">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:rounded-md focus:bg-raised focus:px-3 focus:py-2"
      >
        Skip to the studio
      </a>
      <div className="mx-auto flex h-14 max-w-[1600px] items-center gap-3 px-4 lg:px-6">
        <img src="/favicon.svg" alt="" width={28} height={28} />
        <span className="text-base font-semibold tracking-tight">{PRODUCT_NAME}</span>
        <span className="hidden rounded-full border border-line-strong px-2 py-0.5 font-mono text-[11px] text-dim sm:inline">
          v{__APP_VERSION__} · open source
        </span>
        <a href={REPO_URL} className="ml-auto text-sm text-dim hover:text-fg">
          GitHub
        </a>
      </div>
    </header>
  );
}
