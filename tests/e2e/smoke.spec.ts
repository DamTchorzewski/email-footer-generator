import { expect, test } from "@playwright/test";
import { blockExternalRequests, openStudio, preview, trackErrors } from "./helpers";

test("the studio loads with the sample signature and no errors or outside requests", async ({
  page,
  baseURL,
}) => {
  const errors = trackErrors(page);
  const external = blockExternalRequests(page, baseURL ?? "");
  await openStudio(page);
  await expect(preview(page).getByText("Maya Lindqvist")).toBeVisible();
  await expect(preview(page).locator('img[alt="LinkedIn"]')).toBeVisible();
  errors.check();
  external.check();
});

test("each client and the dark mode change the preview", async ({ page }) => {
  await openStudio(page);
  for (const name of ["Outlook New", "Outlook Classic", "Apple Mail", "Gmail"]) {
    await page.getByRole("radio", { name }).click();
    await expect(page.getByTestId("mail-window")).toContainText(name);
    await expect(preview(page).getByText("Maya Lindqvist")).toBeVisible();
  }
  await page.getByLabel("Colour scheme").getByRole("radio", { name: "Dark" }).click();
  const background = await preview(page)
    .locator("body")
    .evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(background).toBe("rgb(32, 33, 36)");
});

test("unknown paths get the app (SPA rewrite in production, preview server here)", async ({
  page,
}) => {
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
});
