import { readFileSync } from "node:fs";
import { fileURLToPath, URL } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

interface FirebaseHeaders {
  hosting: { headers: { source: string; headers: { key: string; value: string }[] }[] };
}

/**
 * The security headers of the live demo (firebase.json, the one source), also sent by `vite preview`, so the
 * e2e tests run under the same CSP as production. `upgrade-insecure-requests` is dropped locally: the preview
 * is plain http.
 */
function productionHeaders(): Record<string, string> {
  const config = JSON.parse(readFileSync("firebase.json", "utf8")) as FirebaseHeaders;
  const all = config.hosting.headers.find((h) => h.source === "**")?.headers ?? [];
  return Object.fromEntries(
    all
      .filter((h) => h.key !== "Cache-Control")
      .map((h) => [h.key, h.value.replace(/;\s*upgrade-insecure-requests/, "")]),
  );
}

const { version } = JSON.parse(readFileSync("package.json", "utf8")) as { version: string };

export default defineConfig({
  define: { __APP_VERSION__: JSON.stringify(version) },
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  build: {
    target: "es2023",
    sourcemap: false,
    // the CSP allows fonts from 'self' only, not data: URLs
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 800,
  },
  preview: {
    headers: productionHeaders(),
  },
});
