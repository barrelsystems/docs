import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  // Browser regressions must not pollute production analytics or error dashboards.
  for (const pattern of ["https://*.ingest.us.sentry.io/**", "https://us.i.posthog.com/**"])
    await page.route(pattern, (route) =>
      route.fulfill({ status: 200, contentType: "application/json", body: "{}" }),
    );
});

test("command palette uses the product input and supports keyboard search", async ({ page }) => {
  await page.goto("");
  await page.getByRole("button", { name: /^Search(?: documentation)?$/ }).click();
  const dialog = page.getByRole("dialog", { name: /^Search(?: documentation)?$/ });
  const input = dialog.getByRole("combobox");

  await expect(dialog).toBeVisible();
  await expect(input).toBeFocused();
  expect(await input.evaluate((element) => getComputedStyle(element).outlineStyle)).toBe("none");
  expect(
    await dialog.evaluate((element) => Math.round(element.getBoundingClientRect().width)),
  ).toBe(520);
  await input.fill("project token");
  await expect(dialog.getByRole("option").first()).toBeVisible();
  await input.press("ArrowDown");
  await expect(input).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(page.getByRole("button", { name: /^Search(?: documentation)?$/ })).toBeFocused();
});

test("search failure stays inside the palette and navigation remains available", async ({
  page,
}) => {
  await page.route("**/pagefind/**", (route) => route.abort());
  await page.goto("");
  await page.getByRole("button", { name: /^Search(?: documentation)?$/ }).click();
  await page.getByRole("combobox").fill("example");
  await expect(page.getByRole("alert")).toContainText("Search is unavailable");
  await page.keyboard.press("Escape");
  await expect(page.locator('.docs-navigation a[href="/docs/sdk/electron/"]')).toBeVisible();
});

test("keyboard result selection navigates without reloading the document", async ({ page }) => {
  await page.goto("");
  await page.getByRole("button", { name: /^Search(?: documentation)?$/ }).click();
  await page.getByRole("combobox").fill("project token");
  await expect(page.getByRole("option").first()).toBeVisible();
  await page.getByRole("combobox").press("Enter");
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await expect(page).not.toHaveURL(/\/docs\/$/);
});

test("opening search from a menu takes one click", async ({ page }) => {
  await page.goto("");
  await page.getByLabel("Page formats").click();
  await expect(page.getByRole("menu")).toBeVisible();
  await page.getByRole("button", { name: /^Search(?: documentation)?$/ }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("menu")).not.toBeVisible();
});

test("search stays within short desktop windows", async ({ page }) => {
  for (const width of [1024, 1440]) {
    await page.setViewportSize({ width, height: 400 });
    await page.goto("");
    await page.getByRole("button", { name: /^Search(?: documentation)?$/ }).click();
    const box = await page.getByRole("dialog", { name: "Search documentation" }).boundingBox();

    if (!box) throw new Error("Search dialog is missing");

    expect(box.y + box.height).toBeLessThanOrEqual(384);
    await page.keyboard.press("Escape");
  }
});
