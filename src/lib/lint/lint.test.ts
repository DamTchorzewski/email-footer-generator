import { describe, expect, it } from "vitest";
import { GMAIL_CLIP_BYTES, lintHtml } from "./lint";

const ids = (html: string) => lintHtml(html).issues.map((i) => i.id);
/** A styled cell inside a table (a bare <td> is dropped by the HTML parser). */
const cell = (style: string) => `<table><tr><td style="${style}"></td></tr></table>`;

describe("lintHtml", () => {
  it("reports the UTF-8 size", () => {
    expect(lintHtml("<p>żółw</p>").bytes).toBe(14);
  });

  it("flags Gmail clipping as an error past 102 KB and a warning past 25 KB", () => {
    const big = `<p>${"x".repeat(GMAIL_CLIP_BYTES)}</p>`;
    expect(lintHtml(big).issues[0]).toMatchObject({ id: "gmail-clip", level: "error" });
    const medium = `<p>${"x".repeat(30 * 1024)}</p>`;
    expect(lintHtml(medium).issues[0]).toMatchObject({ id: "gmail-clip", level: "warning" });
  });

  it("flags Base64, SVG and WebP images", () => {
    expect(ids('<img src="data:image/png;base64,AA" width="1" height="1" alt="">')).toContain(
      "base64-image",
    );
    expect(ids('<img src="https://x/a.svg" width="1" height="1" alt="">')).toContain("svg");
    expect(ids("<svg></svg>")).toContain("svg");
    expect(ids('<img src="https://x/a.webp?v=2" width="1" height="1" alt="">')).toContain("webp");
  });

  it("flags images without size attributes, alt or https", () => {
    const found = ids('<img src="http://x/a.png">');
    expect(found).toEqual(
      expect.arrayContaining(["img-size-attributes", "img-alt", "img-insecure"]),
    );
  });

  it("counts every offending place", () => {
    const report = lintHtml('<img src="a.png"><img src="b.png">');
    expect(report.issues.find((i) => i.id === "img-alt")?.count).toBe(2);
  });

  it("flags widths over 600 px in attributes and styles", () => {
    expect(ids('<table width="700"></table>')).toContain("too-wide");
    expect(ids(cell("width:640px"))).toContain("too-wide");
    expect(ids('<table width="100%" style="max-width:700px"></table>')).not.toContain("too-wide");
  });

  it("flags unsafe and empty links", () => {
    expect(ids('<a href="javascript:alert(1)">x</a>')).toContain("unsafe-link");
    expect(ids('<a href="#">x</a>')).toContain("empty-link");
  });

  it("flags what the Word engine of Outlook Classic ignores", () => {
    expect(ids('<div style="display:flex"></div>')).toContain("word-layout");
    expect(ids('<div style="float:left"></div>')).toContain("word-layout");
    expect(ids(cell("background-image:url(a.png)"))).toContain("word-background-image");
    expect(ids(cell("border-radius:6px"))).toContain("word-border-radius");
    expect(ids(cell("border-radius:0"))).not.toContain("word-border-radius");
    expect(ids(cell("box-shadow:0 0 1px #000"))).toContain("word-box-shadow");
  });

  it("flags elements every client removes", () => {
    expect(ids("<script>x</script>")).toContain("stripped-elements");
  });

  it("sorts errors before warnings before info", () => {
    const levels = lintHtml(
      '<style></style><img src="data:x"><table width="900"></table>',
    ).issues.map((i) => i.level);
    expect(levels).toEqual(
      [...levels].sort(
        (a, b) => ["error", "warning", "info"].indexOf(a) - ["error", "warning", "info"].indexOf(b),
      ),
    );
  });

  it("finds nothing in clean table HTML", () => {
    const html =
      '<table role="presentation"><tr><td><img src="https://x/a.png" width="20" height="20" alt="a"></td></tr></table>';
    expect(lintHtml(html).issues).toEqual([]);
  });
});
