import { describe, expect, it } from "vitest";
import { applyRow, parseTeamCsv, type TeamRow } from "../bulk/csv";
import { teamFiles } from "../bulk/zip";
import { contrast, parseColor } from "../color";
import { fromConfigJson, toConfigJson } from "../share/config-file";
import { decodeSignature, encodeSignature } from "../share/hash";
import { DARK_BACKGROUND } from "../simulate/dark";
import { compileSignature } from "./compile";
import { applyPalette, PALETTES } from "./palettes";
import { sampleSignature } from "./schema";

const BASE = "https://cdn.example.com/public";
const sample = sampleSignature(BASE);
const ratio = (a: string, b: string) => {
  const x = parseColor(a);
  const y = parseColor(b);
  if (!x || !y) throw new Error(`bad colour ${a} ${b}`);
  return contrast(x, y);
};
const AA = 4.5;

describe("palettes", () => {
  it("have unique ids and complete colours", () => {
    expect(new Set(PALETTES.map((p) => p.id)).size).toBe(PALETTES.length);
    for (const p of PALETTES) {
      for (const v of [...Object.values(p.light), ...Object.values(p.dark)]) {
        expect(v).toMatch(/^#[0-9a-f]{6}$/);
      }
    }
  });

  for (const p of PALETTES) {
    it(`${p.id}: text colours pass WCAG AA in light and in every dark mode`, () => {
      for (const key of ["text", "muted", "link", "primary"] as const) {
        expect(ratio(p.light[key], "#ffffff"), `${key} on white`).toBeGreaterThanOrEqual(AA);
        for (const bg of [DARK_BACKGROUND.apple, DARK_BACKGROUND.outlook, DARK_BACKGROUND.gmail]) {
          expect(ratio(p.dark[key], bg), `dark ${key} on ${bg}`).toBeGreaterThanOrEqual(AA);
        }
      }
      // the button and the corporate banner: white text on the accent
      expect(ratio("#ffffff", p.light.primary)).toBeGreaterThanOrEqual(AA);
    });
  }

  it("the default sample is the first palette", () => {
    const first = PALETTES[0];
    expect(sample.style.palette).toBe(first.id);
    expect(sample.style).toMatchObject(first.light);
    expect(sample.dark).toMatchObject(first.dark);
  });

  it("goes into the compiled HTML, light and dark", () => {
    const ocean = applyPalette(sample, "ocean");
    const { fragment } = compileSignature(ocean, { assetBase: BASE });
    expect(fragment).toContain("#1d4ed8");
    expect(fragment).toContain("#93c5fd !important");
    expect(fragment).not.toContain(PALETTES[0].light.primary);
  });

  it("travels in the share link and the JSON file", () => {
    const forest = applyPalette(sample, "forest");
    expect(decodeSignature(encodeSignature(forest))?.style.palette).toBe("forest");
    const json = fromConfigJson(toConfigJson(forest));
    expect(json.ok && json.signature.style.palette).toBe("forest");
    expect(json.ok && json.signature.dark.link).toBe("#86efac");
  });

  it("ignores unknown ids", () => {
    expect(applyPalette(sample, "nope")).toBe(sample);
  });

  it("can be set per person in the team CSV and lands in the ZIP", () => {
    const csv = parseTeamCsv("name,palette\nAda,Ocean blue\nBo,\nCy,rainbow\n");
    expect(csv.rows).toHaveLength(2);
    expect(csv.problems[0]?.message).toMatch(/Unknown palette/);
    expect(applyRow(sample, csv.rows[0] as TeamRow).style.primary).toBe("#1d4ed8");
    expect(applyRow(sample, csv.rows[1] as TeamRow).style.palette).toBe("footmark");
    const files = teamFiles(sample, csv.rows, {
      assetBase: BASE,
      appUrl: "https://a.example/",
      productName: "Footmark",
    });
    expect(files.find((f) => f.path === "signatures/ada.html")?.content).toContain("#1d4ed8");
    expect(files.find((f) => f.path === "links.csv")?.content).toContain(
      "Ada,maya@example.com,ocean,",
    );
  });
});
