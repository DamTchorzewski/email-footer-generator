// Raw screenshots for the README boards: desktop at 1440x900 scale 2, phone at 390x844 scale 3, dark theme,
// the built-in sample signature. Run: pnpm readme:shots (live site; SITE_URL=http://localhost:4173 for a local
// preview), then pnpm readme:showcase.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(path.join(process.cwd(), "package.json"));
const { chromium } = require("@playwright/test");
const URL = process.env.SITE_URL ?? "https://email-footer-generator.damreboot.pl";
const OUT = process.argv[2] ?? ".scratch/readme-shots";
fs.mkdirSync(OUT, { recursive: true });

const desk = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 };
const mob = {
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 3,
  isMobile: true,
  hasTouch: true,
};

const section = (name) => (page) =>
  page
    .getByRole("link", { name: new RegExp(`^${name}`) })
    .or(page.getByRole("tab", { name, exact: true }))
    .first()
    .click();
const toggle = (name) => (page) =>
  page.getByRole("switch", { name }).or(page.getByLabel(name)).first().click();
const pick = (page, name) =>
  page
    .getByRole("radio", { name, exact: true })
    .or(page.getByRole("button", { name, exact: true }));
const button = (name) => (page) => pick(page, name).first().click();
const steps =
  (...fns) =>
  async (page) => {
    for (const fn of fns) {
      await fn(page);
      await page.waitForTimeout(400);
    }
  };

const browser = await chromium.launch();
async function shoot(opts, name, act) {
  const ctx = await browser.newContext({
    ...opts,
    colorScheme: "dark",
    reducedMotion: "reduce",
    locale: "en-GB",
  });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  if (act) await act(page);
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${OUT}/${name}.png` });
  await ctx.close();
  console.log("shot", name);
}

await shoot(desk, "desk-studio");
await shoot(desk, "desk-styling", steps(section("Styling"), button("Ocean blue")));
await shoot(desk, "desk-content", steps(section("Content")));
await shoot(desk, "desk-utm", steps(section("UTM"), toggle("Add tracking labels to links")));
await shoot(mob, "mob-studio");
await shoot(mob, "mob-styling", steps(section("Styling")));
await shoot(mob, "mob-preview", async (p) => {
  await p
    .getByRole("heading", { name: "Live preview in e-mail apps" })
    .evaluate((h) => h.scrollIntoView({ block: "start" }));
});
await browser.close();
