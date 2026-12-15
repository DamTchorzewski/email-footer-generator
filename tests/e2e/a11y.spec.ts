import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { openStudio } from "./helpers";

test.use({ reducedMotion: "reduce" });

test("WCAG 2.2 AA on the studio", async ({ page }) => {
  await openStudio(page);
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    // the preview frame shows the user's own signature colours, which the user chooses
    .exclude('iframe[title^="Signature preview"]')
    .analyze();
  expect(
    violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`),
  ).toEqual([]);
});
