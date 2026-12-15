import { useMemo } from "react";
import { ASSET_BASE_URL } from "@/config/product";
import { compileSignature } from "@/lib/signature/compile";
import type { Signature } from "@/lib/signature/schema";
import { useStudio } from "@/state/store";

/**
 * The compiled signature for export (images from the CDN) and the same HTML for the preview, with the CDN base
 * swapped for this app's own origin: jsDelivr cannot serve the repository while it is private, and the preview
 * then asks no other host for the sample images and icons.
 */
export function localizeAssets(html: string, origin: string): string {
  return html.replaceAll(ASSET_BASE_URL, origin);
}

export function useCompiled(signature?: Signature) {
  const current = useStudio((s) => s.signature);
  const s = signature ?? current;
  return useMemo(() => {
    const compiled = compileSignature(s, { assetBase: ASSET_BASE_URL });
    const origin = typeof window === "undefined" ? "" : window.location.origin;
    return { ...compiled, preview: localizeAssets(compiled.fragment, origin) };
  }, [s]);
}
