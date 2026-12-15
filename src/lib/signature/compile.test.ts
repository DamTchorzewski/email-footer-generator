import { describe, expect, it } from "vitest";
import { lintHtml } from "../lint/lint";
import { compileSignature, toPlainText } from "./compile";
import { formatHtml, minifyHtml } from "./format";
import { parseSignature, sampleSignature, TEMPLATE_IDS, type SignatureInput } from "./schema";

const BASE = "https://cdn.example.com/public";
const sample = () => sampleSignature(BASE);
const build = (input: SignatureInput = {}) =>
  compileSignature(parseSignature({ ...sample(), ...input }), { assetBase: BASE });
const parse = (html: string) => new DOMParser().parseFromString(html, "text/html");

describe("compileSignature snapshots", () => {
  for (const template of TEMPLATE_IDS) {
    it(`${template}: document`, () => {
      expect(formatHtml(build({ template }).document)).toMatchSnapshot();
    });
  }

  it("right-to-left classic", () => {
    const s = sample();
    expect(
      formatHtml(build({ template: "classic", style: { ...s.style, rtl: true } }).fragment),
    ).toMatchSnapshot();
  });

  it("plain text", () => {
    expect(toPlainText(sample())).toMatchSnapshot();
  });
});

describe("output rules", () => {
  for (const template of TEMPLATE_IDS) {
    describe(template, () => {
      const { document } = build({ template });
      const doc = parse(document);

      it("uses layout tables only", () => {
        const tables = [...doc.querySelectorAll("table")];
        expect(tables.length).toBeGreaterThan(0);
        for (const t of tables) {
          expect(t.getAttribute("role")).toBe("presentation");
          expect(t.getAttribute("cellpadding")).toBe("0");
          expect(t.getAttribute("cellspacing")).toBe("0");
          expect(t.getAttribute("border")).toBe("0");
        }
      });

      it("gives every image width, height and alt, and never Base64", () => {
        for (const i of doc.querySelectorAll("img")) {
          expect(i.getAttribute("width")).toMatch(/^\d+$/);
          expect(i.getAttribute("height")).toMatch(/^\d+$/);
          expect(i.hasAttribute("alt")).toBe(true);
          expect(i.getAttribute("src")).toMatch(/^https:\/\//);
        }
      });

      it("stays within 600 px", () => {
        for (const el of doc.querySelectorAll("[width]")) {
          const w = el.getAttribute("width") ?? "";
          if (w.endsWith("%")) continue;
          expect(Number(w)).toBeLessThanOrEqual(600);
        }
      });

      it("has no div, flex, svg or script", () => {
        expect(document).not.toMatch(/<div|<svg|<script|display:flex|display:grid/i);
      });

      it("has the MSO width wrapper and the dark-mode meta tags", () => {
        expect(document).toContain("<!--[if mso]><table");
        expect(document).toContain('<meta name="color-scheme" content="light dark">');
        expect(document).toContain("@media (prefers-color-scheme: dark)");
        expect(document).toContain("[data-ogsc] .efg-text");
      });

      it("passes the linter without errors or warnings", () => {
        const report = lintHtml(document);
        expect(report.issues.filter((i) => i.level !== "info")).toEqual([]);
      });
    });
  }
});

describe("user values", () => {
  it("escapes text and attributes", () => {
    const s = sample();
    const { document } = build({
      person: { ...s.person, name: `<img src=x onerror="alert(1)">`, title: `"quoted" & 'single'` },
    });
    expect(document).not.toContain("<img src=x");
    expect(document).toContain("&lt;img src=x onerror=&quot;alert(1)&quot;&gt;");
    expect(document).toContain("&quot;quoted&quot; &amp; &#39;single&#39;");
  });

  it("drops javascript: and data: links and images", () => {
    const s = sample();
    const { document } = build({
      person: { ...s.person, avatarUrl: "data:image/png;base64,AAAA" },
      contact: { ...s.contact, website: "javascript:alert(1)" },
      social: { ...s.social, github: "javascript:alert(1)" },
    });
    expect(document).not.toMatch(/javascript:|data:image/);
  });

  it("adds https:// to a bare domain", () => {
    const s = sample();
    const { document } = build({ contact: { ...s.contact, website: "northlight.example.com" } });
    expect(document).toContain('href="https://northlight.example.com/"');
    expect(document).toContain(">northlight.example.com<");
  });

  it("links phone numbers, e-mail and WhatsApp numbers", () => {
    const s = sample();
    const { document } = build({ social: { ...s.social, whatsapp: "+48 600 100 200" } });
    expect(document).toContain('href="tel:+48221002030"');
    expect(document).toContain('href="mailto:maya@example.com"');
    expect(document).toContain('href="https://wa.me/48600100200"');
  });

  it("omits empty sections", () => {
    const { document } = compileSignature(parseSignature({ person: { name: "Solo" } }), {
      assetBase: BASE,
    });
    expect(document).toContain("Solo");
    expect(document).not.toContain("<img");
    expect(document).not.toContain("<a ");
  });

  it("clamps the width and survives broken input", () => {
    const s = parseSignature({ style: { width: 9000, primary: "red", font: "comic-sans" } });
    expect(s.style.width).toBe(520);
    expect(s.style.primary).toBe("#5a3ee8");
    expect(s.style.font).toBe("arial");
  });
});

describe("options", () => {
  it("uses the asset base for icons", () => {
    const { document } = build();
    expect(document).toContain(`src="${BASE}/icons/linkedin-brand.png"`);
    expect(document).toContain(`src="${BASE}/icons/phone-brand.png"`);
  });

  it("adds UTM parameters only to the chosen targets", () => {
    const s = sample();
    const { document } = build({
      utm: {
        enabled: true,
        source: "email",
        medium: "signature",
        campaign: "q1",
        website: true,
        cta: true,
        social: false,
      },
    });
    expect(document).toContain(
      "https://example.com/?utm_source=email&amp;utm_medium=signature&amp;utm_campaign=q1",
    );
    expect(document).toContain("https://calendly.com/example/20min?utm_source=email");
    expect(document).toContain(`href="${s.social.github}"`);
    expect(document).not.toMatch(/mailto:[^"]*utm_/);
  });

  it("writes no dark CSS when dark mode is off", () => {
    const s = sample();
    const { document, fragment } = build({ dark: { ...s.dark, enabled: false } });
    expect(fragment).not.toContain("<style");
    expect(document).toContain('content="light"');
  });

  it("sets dir=rtl and swaps the sides", () => {
    const s = sample();
    const { fragment } = build({ style: { ...s.style, rtl: true } });
    expect(fragment).toContain('dir="rtl"');
    expect(fragment).toContain("text-align:right");
    expect(fragment).not.toContain("text-align:left");
  });

  it("is deterministic", () => {
    expect(build().document).toBe(build().document);
  });

  it("stays small: every template far under Gmail's clipping limit", () => {
    for (const template of TEMPLATE_IDS) {
      expect(new TextEncoder().encode(build({ template }).document).length).toBeLessThan(20 * 1024);
    }
  });
});

describe("format", () => {
  it("minify keeps MSO comments and drops others", () => {
    const html =
      "<table>\n  <!-- note -->\n  <tr>\n<!--[if mso]><td>x</td><![endif]--></tr>\n</table>";
    expect(minifyHtml(html)).toBe("<table><tr><!--[if mso]><td>x</td><![endif]--></tr></table>");
  });

  it("format indents blocks and round-trips through minify", () => {
    const html = build().fragment;
    const pretty = formatHtml(html);
    expect(pretty.split("\n").length).toBeGreaterThan(20);
    expect(minifyHtml(pretty)).toBe(minifyHtml(html));
  });
});
