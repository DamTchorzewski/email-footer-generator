import { parseSignature, type Signature } from "../signature/schema";

/** The `.json` export: the design plus a marker, so an import can tell our file from any other JSON. */

export const CONFIG_KIND = "email-footer-generator/signature";

export function toConfigJson(s: Signature): string {
  return `${JSON.stringify({ kind: CONFIG_KIND, ...s }, null, 2)}\n`;
}

export type ImportResult = { ok: true; signature: Signature } | { ok: false; error: string };

export function fromConfigJson(text: string): ImportResult {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, error: "The file is not valid JSON." };
  }
  if (
    typeof data !== "object" ||
    data === null ||
    (data as { kind?: unknown }).kind !== CONFIG_KIND
  ) {
    return { ok: false, error: "This JSON file is not a signature exported by this app." };
  }
  return { ok: true, signature: parseSignature(data) };
}
