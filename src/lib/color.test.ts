import { describe, expect, it } from "vitest";
import { contrast, hslToRgb, invertLightness, parseColor, rgbToHsl, toHex } from "./color";

describe("color", () => {
  it("parses hex and rgb", () => {
    expect(parseColor("#fff")).toEqual({ r: 255, g: 255, b: 255 });
    expect(parseColor("#5A3EE8")).toEqual({ r: 90, g: 62, b: 232 });
    expect(parseColor("rgba(1, 2, 3, 0.5)")).toEqual({ r: 1, g: 2, b: 3 });
    expect(parseColor("red")).toBeUndefined();
  });

  it("round-trips through HSL", () => {
    const c = { r: 90, g: 62, b: 232 };
    expect(toHex(hslToRgb(rgbToHsl(c)))).toBe("#5a3ee8");
  });

  it("inverts lightness and keeps greys grey", () => {
    expect(toHex(invertLightness({ r: 255, g: 255, b: 255 }))).toBe("#000000");
    expect(toHex(invertLightness({ r: 17, g: 17, b: 17 }))).toBe("#eeeeee");
  });

  it("computes WCAG contrast", () => {
    expect(contrast({ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 })).toBeCloseTo(21, 0);
    expect(contrast({ r: 1, g: 1, b: 1 }, { r: 1, g: 1, b: 1 })).toBe(1);
  });
});
