import { describe, expect, it } from "vitest";
import { compileSignature } from "@/lib/signature/compile";
import { formatHtml } from "@/lib/signature/format";
import { sampleSignature } from "@/lib/signature/schema";
import { CLIENTS, renderForClient } from "./clients";

const BASE = "https://cdn.example.com/public";
const { fragment } = compileSignature(sampleSignature(BASE), { assetBase: BASE });

describe("the signature as each client shows it", () => {
  for (const client of CLIENTS) {
    for (const dark of [false, true]) {
      it(`${client.label}, ${dark ? "dark" : "light"}`, () => {
        expect(formatHtml(renderForClient(fragment, client.id, dark))).toMatchSnapshot();
      });
    }
  }

  it("Gmail drops the style block; Apple Mail keeps it", () => {
    expect(renderForClient(fragment, "gmail", false)).not.toContain("<style");
    expect(renderForClient(fragment, "apple-mail", true)).toContain("@media all");
  });
});
