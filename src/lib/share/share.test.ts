import { describe, expect, it } from "vitest";
import { sampleSignature } from "../signature/schema";
import { fromConfigJson, toConfigJson } from "./config-file";
import { decodeSignature, encodeSignature, shareUrl, signatureFromHash } from "./hash";
import { addVersion, loadVersions, MAX_VERSIONS, saveVersions } from "./versions";

const sample = sampleSignature("https://cdn.example.com/public");

describe("URL hash", () => {
  it("round-trips a design", () => {
    expect(decodeSignature(encodeSignature(sample))).toEqual(sample);
  });

  it("is compact enough for a link", () => {
    expect(encodeSignature(sample).length).toBeLessThan(2000);
  });

  it("builds a link and reads it back, replacing an old hash", () => {
    const url = shareUrl("https://app.example.com/#s=old", sample);
    expect(url.startsWith("https://app.example.com/#s=")).toBe(true);
    expect(signatureFromHash(new URL(url).hash)).toEqual(sample);
  });

  it("ignores broken and foreign hashes", () => {
    expect(signatureFromHash("#s=garbage")).toBeUndefined();
    expect(signatureFromHash("#other=1")).toBeUndefined();
    expect(signatureFromHash("")).toBeUndefined();
  });
});

describe("config file", () => {
  it("round-trips through JSON", () => {
    const result = fromConfigJson(toConfigJson(sample));
    expect(result).toEqual({ ok: true, signature: sample });
  });

  it("rejects invalid and foreign JSON", () => {
    expect(fromConfigJson("{")).toMatchObject({ ok: false });
    expect(fromConfigJson('{"name":"x"}')).toMatchObject({ ok: false });
  });

  it("fills missing fields with defaults", () => {
    const result = fromConfigJson(
      '{"kind":"email-footer-generator/signature","person":{"name":"A"}}',
    );
    expect(result.ok && result.signature.person.name).toBe("A");
    expect(result.ok && result.signature.style.width).toBe(520);
  });
});

describe("saved versions", () => {
  it("adds newest first and caps the list", () => {
    let list = loadVersions({ getItem: () => null });
    for (let i = 0; i < MAX_VERSIONS + 3; i++) {
      list = addVersion(list, `v${i}`, sample, new Date(Date.UTC(2026, 0, 1, 0, i)), `id${i}`);
    }
    expect(list).toHaveLength(MAX_VERSIONS);
    expect(list[0]?.name).toBe(`v${MAX_VERSIONS + 2}`);
  });

  it("survives a storage round trip and junk", () => {
    const store = new Map<string, string>();
    const storage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
    };
    saveVersions(storage, addVersion([], " ", sample, new Date(0), "a"));
    expect(loadVersions(storage)[0]).toMatchObject({ id: "a", name: "Untitled" });
    store.set("efg:versions", "not json");
    expect(loadVersions(storage)).toEqual([]);
  });
});
