/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Optional base URL of the exported signatures' images (.env.example). */
  readonly VITE_ASSET_BASE_URL?: string;
}

declare const __APP_VERSION__: string;
