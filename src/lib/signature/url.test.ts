import { describe, expect, it } from "vitest";
import { displayUrl, mailtoHref, safeUrl, telHref, whatsappHref, withUtm } from "./url";

const utm = { source: "email", medium: "signature", campaign: "", content: "" };

describe("url", () => {
  it("accepts safe schemes and adds https", () => {
    expect(safeUrl("example.com")).toBe("https://example.com/");
    expect(safeUrl(" https://example.com/a?b=1 ")).toBe("https://example.com/a?b=1");
    expect(safeUrl("mailto:a@example.com")).toBe("mailto:a@example.com");
    expect(safeUrl("javascript:alert(1)")).toBe("");
    expect(safeUrl("data:text/html,x")).toBe("");
    expect(safeUrl("")).toBe("");
    expect(safeUrl("https://")).toBe("");
  });

  it("builds tel, mailto and WhatsApp links", () => {
    expect(telHref("+48 (22) 100-20-30")).toBe("tel:+48221002030");
    expect(telHref("n/a")).toBe("");
    expect(mailtoHref("maya@example.com")).toBe("mailto:maya@example.com");
    expect(mailtoHref("not an address")).toBe("");
    expect(whatsappHref("+48 600 100 200")).toBe("https://wa.me/48600100200");
    expect(whatsappHref("wa.me/48600100200")).toBe("https://wa.me/48600100200");
  });

  it("shows a readable address", () => {
    expect(displayUrl("https://www.example.com/")).toBe("www.example.com");
  });

  it("adds UTM parameters, keeps existing ones and the hash", () => {
    expect(withUtm("https://example.com/a?x=1#top", utm)).toBe(
      "https://example.com/a?x=1&utm_source=email&utm_medium=signature#top",
    );
    expect(withUtm("https://example.com/?utm_source=keep", utm)).toBe(
      "https://example.com/?utm_source=keep&utm_medium=signature",
    );
    expect(withUtm("mailto:a@example.com", utm)).toBe("mailto:a@example.com");
  });
});
