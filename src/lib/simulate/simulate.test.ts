import { describe, expect, it } from "vitest";
import { mapColors, simulateDarkMode } from "./dark";
import { simulateWordEngine } from "./word";

const html =
  "<style>@media (prefers-color-scheme: dark){.efg-text{color:#fff !important;}}</style>" +
  '<table class="efg-root" bgcolor="#ffffff" style="background-color:#ffffff;color:#111111;border-top:1px solid #222222;">' +
  '<tr><td style="color:#5a3ee8;border-radius:6px;box-shadow:0 0 1px #000;max-width:300px;">x</td></tr></table>';

describe("simulateDarkMode", () => {
  it("off leaves the HTML alone", () => {
    expect(simulateDarkMode(html, "off")).toBe(html);
  });

  it("apple turns on the signature's own dark rules", () => {
    const out = simulateDarkMode(html, "apple");
    expect(out).toContain("@media all{");
    expect(out).toContain("background-color:#ffffff");
  });

  it("outlook darkens light backgrounds, lightens dark text and adds data-ogsc", () => {
    const out = simulateDarkMode(html, "outlook");
    expect(out).toContain('bgcolor="#000000"');
    expect(out).toContain("background-color:#000000");
    expect(out).toContain("color:#eeeeee");
    expect(out).toContain("solid #dddddd");
    expect(out).toContain('data-ogsc="" class="efg-root"');
  });

  it("outlook keeps mid-tone brand colours", () => {
    expect(simulateDarkMode(html, "outlook")).toContain("color:#5a3ee8");
  });

  it("gmail inverts every colour and drops the style block", () => {
    const out = simulateDarkMode(html, "gmail");
    expect(out).not.toContain("<style");
    expect(out).toContain("background-color:#000000");
    expect(out).toContain("color:#eeeeee");
    expect(out).not.toContain("color:#5a3ee8");
  });
});

describe("mapColors", () => {
  it("handles 3-digit hex and rgb()", () => {
    const out = mapColors('<p style="color:#000;background:rgb(255, 255, 255)">', (_p, c) => ({
      r: 255 - c.r,
      g: 255 - c.g,
      b: 255 - c.b,
    }));
    expect(out).toBe('<p style="color:#ffffff;background:#000000">');
  });
});

describe("simulateWordEngine", () => {
  it("opens the MSO comments and drops what Word ignores", () => {
    const out = simulateWordEngine(`<!--[if mso]><table width="520"><tr><td><![endif]-->${html}`);
    expect(out.startsWith('<table width="520">')).toBe(true);
    expect(out).not.toMatch(/border-radius|box-shadow|max-width/);
    expect(out).toContain("color:#5a3ee8");
  });
});
