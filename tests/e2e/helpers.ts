import { expect, type FrameLocator, type Page } from "@playwright/test";

/** Fails the test on any console error or uncaught exception (CSP violations included). */
export function trackErrors(page: Page): { check: () => void } {
  const errors: string[] = [];
  page.on("console", (message) => {
    // the init script of openStudio also runs in the sandboxed preview frame, which blocks it: not an app error
    if (message.type() === "error" && !message.text().includes("about:srcdoc"))
      errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  return {
    check: () => {
      expect(errors, "console errors").toEqual([]);
    },
  };
}

/** Fails the test when the page asks any host other than its own: nothing leaves the browser. */
export function blockExternalRequests(page: Page, baseURL: string): { check: () => void } {
  const external: string[] = [];
  const origin = new URL(baseURL).origin;
  void page.route("**/*", (route) => {
    const url = route.request().url();
    if (
      url.startsWith(origin) ||
      url.startsWith("data:") ||
      url.startsWith("blob:") ||
      url.startsWith("about:")
    ) {
      return route.continue();
    }
    external.push(url);
    return route.abort();
  });
  return {
    check: () => {
      expect(external, "requests to other hosts").toEqual([]);
    },
  };
}

/** The preview frame of the client simulator. */
export function preview(page: Page): FrameLocator {
  return page.frameLocator('iframe[title^="Signature preview"]');
}

/** Opens the studio with a clean localStorage. */
export async function openStudio(page: Page, path = "/"): Promise<void> {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("e2e-started")) {
      localStorage.clear();
      sessionStorage.setItem("e2e-started", "1");
    }
  });
  await page.goto(path);
  await expect(page.locator("h1")).toBeVisible();
}

/** Opens a studio section: a link of the section nav on wide screens, a tab on narrower ones. */
export async function openSection(page: Page, name: string): Promise<void> {
  const nav = page.getByRole("navigation", { name: "Studio sections" });
  const pattern = new RegExp(`^${name}`);
  if (await nav.isVisible()) await nav.getByRole("link", { name: pattern }).click();
  else await page.getByRole("tab", { name: pattern }).click();
}
