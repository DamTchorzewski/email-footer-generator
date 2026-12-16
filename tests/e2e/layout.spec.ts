import { expect, test } from "@playwright/test";
import { openStudio } from "./helpers";

test("no scroll box inside the page: one page scroll", async ({ page }) => {
  await openStudio(page);
  const boxes = await page.evaluate(() =>
    [...document.querySelectorAll("main *")]
      .filter((el) => {
        const { overflowY, overflowX } = getComputedStyle(el);
        const scrolls = (v: string) => v === "auto" || v === "scroll";
        return (
          (scrolls(overflowY) && el.scrollHeight > el.clientHeight + 1) ||
          (scrolls(overflowX) && el.scrollWidth > el.clientWidth + 1)
        );
      })
      .map((el) => el.outerHTML.slice(0, 80)),
  );
  expect(boxes).toEqual([]);
});

test("wide screens: the studio tabs switch a section and keep the preview in view", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "desktop", "wide layout only");
  await openStudio(page);
  const tabs = page.getByRole("tablist", { name: "Studio sections" });
  await tabs.getByRole("tab", { name: /^UTM/ }).click();
  await expect(tabs.getByRole("tab", { name: /^UTM/ })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("button", { name: "Copy signature" })).toBeInViewport();
  await expect(page.getByTestId("mail-window")).toBeInViewport();
});
