import { parseSignature, type Signature } from "../signature/schema";

/** Saved versions of a design, kept in this browser's localStorage (never sent anywhere). */

export interface SavedVersion {
  id: string;
  name: string;
  savedAt: string;
  signature: Signature;
}

export const VERSIONS_KEY = "efg:versions";
export const MAX_VERSIONS = 20;

export function loadVersions(storage: Pick<Storage, "getItem">): SavedVersion[] {
  try {
    const raw: unknown = JSON.parse(storage.getItem(VERSIONS_KEY) ?? "[]");
    if (!Array.isArray(raw)) return [];
    return raw
      .filter(
        (v): v is SavedVersion =>
          typeof v === "object" && v !== null && "id" in v && "name" in v && "signature" in v,
      )
      .map((v) => ({ ...v, signature: parseSignature(v.signature) }));
  } catch {
    return [];
  }
}

/** Newest first; the oldest drop out past MAX_VERSIONS. */
export function addVersion(
  list: SavedVersion[],
  name: string,
  signature: Signature,
  now: Date,
  id: string,
): SavedVersion[] {
  const version = { id, name: name.trim() || "Untitled", savedAt: now.toISOString(), signature };
  return [version, ...list].slice(0, MAX_VERSIONS);
}

export function saveVersions(storage: Pick<Storage, "setItem">, list: SavedVersion[]): void {
  storage.setItem(VERSIONS_KEY, JSON.stringify(list));
}
