import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { openSection, openStudio, preview } from "./helpers";

test("editing a field updates the preview, and undo brings it back", async ({ page }) => {
  await openStudio(page);
  await openSection(page, "Content");
  const name = page.getByLabel("Full name");
  await name.fill("Ola Nowak");
  await expect(preview(page).getByText("Ola Nowak")).toBeVisible();
  await page.locator("body").click({ position: { x: 5, y: 5 } });
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(preview(page).getByText("Maya Lindqvist")).toBeVisible();
});

test("picking a layout changes the signature", async ({ page }) => {
  await openStudio(page);
  const before = await preview(page).locator("body").innerHTML();
  await page.getByRole("radio", { name: /Corporate/ }).click();
  await expect(page.getByRole("radio", { name: /Corporate/ })).toHaveAttribute(
    "aria-checked",
    "true",
  );
  await expect.poll(() => preview(page).locator("body").innerHTML()).not.toBe(before);
});

test("the compatibility check shows the size and passes for the sample", async ({ page }) => {
  await openStudio(page);
  await expect(page.getByTestId("size-meter")).toContainText("of Gmail's 102 KB");
  await expect(page.getByTestId("lint-results")).toContainText("Safe for Outlook Classic");
});

test("tracking labels reach the links in the signature", async ({ page }) => {
  await openStudio(page);
  await openSection(page, "UTM");
  await page.getByLabel("Add tracking labels to links").click();
  await page.getByLabel("Source (utm_source)").fill("email-signature");
  await expect(page.getByTestId("utm-example")).toContainText("utm_source=email-signature");
  await expect(
    preview(page).locator('a[href*="utm_source=email-signature"]').first(),
  ).toBeAttached();
});

test("dark modes can be compared side by side", async ({ page }) => {
  await openStudio(page);
  await page.getByLabel("Compare dark modes").click();
  await expect(page.getByTestId("dark-compare").locator("iframe")).toHaveCount(3);
});

test("a shared link opens the same design", async ({ page, context, browserName }) => {
  test.skip(browserName !== "chromium", "clipboard permissions");
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await openStudio(page);
  await openSection(page, "Content");
  await page.getByLabel("Full name").fill("Shared Person");
  await page.getByRole("button", { name: "Export" }).click();
  await page.getByRole("menuitem", { name: "Copy share link" }).click();
  await expect(page.getByRole("status")).toContainText("Link copied");
  const link = await page.evaluate(() => navigator.clipboard.readText());
  expect(link).toContain("#s=");

  const other = await context.newPage();
  await other.goto(link);
  await expect(preview(other).getByText("Shared Person")).toBeVisible();
  await expect(other).not.toHaveURL(/#s=/);
});

test("copy signature puts HTML and text on the clipboard", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await openStudio(page);
  await page.getByRole("button", { name: "Copy signature" }).click();
  await expect(page.getByRole("status")).toContainText("Signature copied");
  const types = await page.evaluate(async () => (await navigator.clipboard.read())[0]?.types ?? []);
  expect(types).toEqual(expect.arrayContaining(["text/html", "text/plain"]));
});

test("a team CSV becomes a ZIP of signatures", async ({ page }) => {
  await openStudio(page);
  await openSection(page, "Team CSV");
  await page.getByTestId("team-csv-input").setInputFiles({
    name: "team.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(
      "name,title,email\nAda Kowal,CTO,ada@example.com\nBen Ito,Designer,ben@example.com\n,Nobody,\n",
    ),
  });
  await expect(page.getByTestId("team-summary")).toContainText("2 people ready");
  await expect(page.getByText("Line 4: No name.")).toBeVisible();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download ZIP (2)" }).first().click();
  const file = await download;
  expect(file.suggestedFilename()).toBe("team-signatures.zip");
  const bytes = await readFile(await file.path());
  expect(bytes.subarray(0, 2).toString()).toBe("PK");
});

test("the design can be saved and downloaded as .html", async ({ page }) => {
  await openStudio(page);
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export" }).click();
  await page.getByRole("menuitem", { name: "Download .html" }).click();
  expect((await download).suggestedFilename()).toBe("maya-lindqvist.html");
  await page.getByRole("button", { name: "Export" }).click();
  await page.getByRole("menuitem", { name: "Saved designs and files" }).click();
  await page.getByRole("dialog").getByLabel("Name").fill("First try");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByRole("dialog")).toContainText("First try");
});

test("a ready palette colours the signature, and a hand-picked colour makes it custom", async ({
  page,
}) => {
  await openStudio(page);
  await openSection(page, "Styling");
  const palettes = page.getByTestId("palettes");
  await palettes.getByRole("radio", { name: "Ocean blue" }).click();
  await expect(palettes.getByRole("radio", { name: "Ocean blue" })).toHaveAttribute(
    "aria-checked",
    "true",
  );
  await expect(preview(page).locator('[style*="#1d4ed8"]').first()).toBeAttached();
  await palettes.getByRole("radio", { name: "Ocean blue" }).press("ArrowRight");
  await expect(palettes.getByRole("radio", { name: "Forest green" })).toBeFocused();
  await expect(preview(page).locator('[style*="#15803d"]').first()).toBeAttached();
  await page.getByLabel("Accent", { exact: true }).fill("#123456");
  await expect(palettes).toContainText("Custom colours");
  await expect(palettes.getByRole("radio", { checked: true })).toHaveCount(0);
});
