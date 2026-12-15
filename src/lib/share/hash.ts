import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from "lz-string";
import { parseSignature, type Signature } from "../signature/schema";

/**
 * The shareable link: the whole design in the URL hash (`#s=…`), JSON compressed with lz-string. The hash never
 * reaches a server, so a shared design stays between the people who have the link.
 */

export const HASH_KEY = "s";

export function encodeSignature(s: Signature): string {
  return compressToEncodedURIComponent(JSON.stringify(s));
}

/** Undefined when the value is not a design this app wrote (a broken or foreign link). */
export function decodeSignature(value: string): Signature | undefined {
  try {
    const json = decompressFromEncodedURIComponent(value);
    if (!json) return undefined;
    const data: unknown = JSON.parse(json);
    if (typeof data !== "object" || data === null || !("version" in data)) return undefined;
    return parseSignature(data);
  } catch {
    return undefined;
  }
}

export function signatureFromHash(hash: string): Signature | undefined {
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  const value = params.get(HASH_KEY);
  return value ? decodeSignature(value) : undefined;
}

export function shareUrl(base: string, s: Signature): string {
  return `${base.replace(/#.*$/, "")}#${HASH_KEY}=${encodeSignature(s)}`;
}
