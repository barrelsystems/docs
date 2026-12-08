import { readdirSync } from "node:fs";
import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  // Browser regressions must not pollute production analytics or error dashboards.
  for (const pattern of ["https://*.ingest.us.sentry.io/**", "https://us.i.posthog.com/**"])
    await page.route(pattern, (route) =>
      route.fulfill({ status: 200, contentType: "application/json", body: "{}" }),
    );
});

test("final section selection and browser-tab naming remain consistent", async ({ page }) => {
  await page.goto("");
  await expect(page).toHaveTitle("Build with Barrel · Barrel");
  await page.locator('.reading-guide a[href="#early-access"]').click();
  await expect(page.locator('.reading-guide a[href="#early-access"]')).toHaveAttribute(
    "aria-current",
    "true",
  );
  await page.locator(".guide-top").click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
});

test("page copy feedback resets and the footer has one resource row", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("");
  await page.locator("barrel-copy-page button").click();
  await expect(page.locator("[data-copy-label]")).toHaveText("Copied");
  await expect(page.locator("[data-copy-label] span:visible")).toHaveText("Copy as Markdown");
  await expect(page.locator(".docs-footer")).toHaveCount(1);
});

test("layouts retain local overflow and reachable controls", async ({ page }) => {
  for (const viewport of [
    { width: 390, height: 844 },
    { width: 844, height: 390 },
    { width: 1440, height: 900 },
    { width: 1920, height: 1080 },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto("sdk/electron/");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await expect(page.getByRole("button", { name: /^Search(?: documentation)?$/ })).toBeVisible();
  }
});

test("favicons follow system appearance and metadata retains the deployment base", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("");
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute("href", "/docs/favicon-96x96.png");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute(
    "href",
    "/docs/favicon-dark-96x96.png",
  );
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute(
    "href",
    "/docs/site.webmanifest",
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://barrel.codes/docs/",
  );
});

test("every generated page keeps its content within mobile and desktop viewports", async ({
  page,
}) => {
  test.setTimeout(90_000);
  const routes = readdirSync("dist/docs", { recursive: true }).filter(
    (path): path is string => typeof path === "string" && path.endsWith(".html"),
  );

  for (const width of [320, 390, 768, 820, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });

    for (const route of routes) {
      await page.goto(route.replace(/index\.html$/, ""));
      await expect(page.locator("h1")).toBeVisible();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        width + "px: " + route,
      ).toBe(true);
    }
  }
});

test("unknown docs routes use the standalone recovery page", async ({ page }) => {
  for (const width of [320, 390, 1024, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    const response = await page.goto("this-page-does-not-exist/");

    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("No page at this coordinate.");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
    await expect(
      page.locator(".docs-header, .docs-navigation, .docs-footer, .article-utility"),
    ).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Back to home", exact: true })).toHaveAttribute(
      "href",
      "https://barrel.codes/",
    );
    await expect(page.getByRole("link", { name: "Documentation", exact: true })).toHaveAttribute(
      "href",
      "/docs/",
    );
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }

  await page.getByRole("link", { name: "Documentation", exact: true }).click();
  await expect(page).toHaveURL(/\/docs\/$/);
  await expect(page.locator(".docs-navigation")).toBeVisible();
});

test("failed page copy keeps the toolbar stable and can be retried", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);

  for (const width of [390, 1024]) {
    await page.setViewportSize({ width, height: 900 });
    await page.route(
      "**/docs/sdk/electron.md",
      (route) => route.fulfill({ status: 503, body: "Unavailable" }),
      { times: 1 },
    );
    await page.goto("sdk/electron/");
    await page.evaluate(() => document.fonts.ready);
    const heading = page.getByRole("heading", { level: 1 });
    const before = await heading.boundingBox();

    if (!before) throw new Error("Article heading is missing");

    await page.locator("barrel-copy-page button").click();
    await expect(page.locator("[data-copy-label]")).toHaveText("Copy unavailable");
    await expect(page.locator("barrel-copy-page button")).toBeEnabled();
    await expect(page.locator(".page-actions").getByRole("link")).toHaveCount(0);
    const after = await heading.boundingBox();

    if (!after) throw new Error("Article heading is missing after the failed copy");

    expect(after.y).toBeCloseTo(before.y, 0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await page.getByRole("button", { name: "Page formats", exact: true }).click();
    await expect(page.getByRole("menuitem", { name: "View as Markdown" })).toHaveAttribute(
      "href",
      "/docs/sdk/electron.md",
    );
    await page.keyboard.press("Escape");
    await page.locator("barrel-copy-page button").click();
    await expect(page.locator("[data-copy-label]")).toHaveText("Copied");
  }
});
