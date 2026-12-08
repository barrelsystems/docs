import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const touchViewports = [
  { name: "small phone", width: 320, height: 568 },
  { name: "phone", width: 390, height: 844 },
  { name: "large phone", width: 430, height: 932 },
  { name: "phone landscape", width: 844, height: 390 },
  { name: "tablet portrait", width: 768, height: 1024 },
  { name: "tablet", width: 820, height: 1180 },
  { name: "tablet landscape", width: 1024, height: 768 },
];

for (const viewport of touchViewports) {
  test.describe(viewport.name, () => {
    test.use({ viewport, hasTouch: true });

    test("reading, navigation and search adapt to the available space", async ({ page }) => {
      await page.route("https://**.i.posthog.com/**", (route) =>
        route.fulfill({ status: 200, body: "{}" }),
      );
      await page.route("https://*.ingest.us.sentry.io/**", (route) =>
        route.fulfill({ status: 200, body: "{}" }),
      );
      await page.goto("sdk/electron/");
      const search = page.getByRole("button", { name: /^Search(?: documentation)?$/, exact: true });

      expect(
        await search.evaluate((element) => element.getBoundingClientRect().height),
      ).toBeGreaterThanOrEqual(44);
      await expect(search.locator("kbd")).not.toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );

      for (const selector of ['[aria-label="Page formats"]', ".expressive-code .copy button"]) {
        const box = await page.locator(selector).first().boundingBox();

        if (!box) throw new Error("Touch control is missing: " + selector);

        expect(box.width).toBeGreaterThanOrEqual(44);
        expect(box.height).toBeGreaterThanOrEqual(44);
      }

      if (viewport.width < 800) {
        await expect(page.locator(".sidebar-pane")).not.toBeVisible();
        await page.locator(".sl-menu-button").click();
        await expect(
          page.locator('.docs-navigation a[href="/docs/sdk/electron/"]'),
        ).toHaveAttribute("aria-current", "page");
        await expect(
          page
            .getByRole("navigation", { name: "Documentation shortcuts" })
            .getByRole("link", { name: "Open console" }),
        ).toBeVisible();
      } else {
        await expect(page.locator(".sidebar-pane")).toBeVisible();
        await expect(page.locator(".sl-menu-button")).not.toBeVisible();
      }

      expect(
        await page
          .locator(".docs-nav-fold summary")
          .first()
          .evaluate((element) => element.getBoundingClientRect().height),
      ).toBeGreaterThanOrEqual(44);
      await search.tap();
      const dialog = page.getByRole("dialog", { name: /^Search(?: documentation)?$/ });
      const input = dialog.getByRole("combobox");

      await input.tap();
      await expect(input).toBeFocused();
      await expect(input).toHaveCSS("font-size", "16px");
      await expect(
        dialog.getByText("↑ ↓ to navigate · Enter to open · Esc to close"),
      ).not.toBeVisible();
      const bounds = await dialog.boundingBox();

      expect(bounds).not.toBeNull();
      if (!bounds) throw new Error("Search dialog is missing");

      expect(bounds.x).toBeGreaterThanOrEqual(0);
      expect(bounds.x + bounds.width).toBeLessThanOrEqual(viewport.width);
      expect(bounds.y + bounds.height).toBeLessThanOrEqual(viewport.height);
      await dialog.getByRole("button", { name: "Close search" }).tap();
      await expect(dialog).not.toBeVisible();
    });
  });
}

for (const width of [390, 820, 1440]) {
  test(`reading and recovery have accessible structure at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.route("https://**.i.posthog.com/**", (route) =>
      route.fulfill({ status: 200, body: "{}" }),
    );
    await page.route("https://*.ingest.us.sentry.io/**", (route) =>
      route.fulfill({ status: 200, body: "{}" }),
    );

    for (const route of ["sdk/electron/", "platform/credentials/", "missing-documentation-page/"]) {
      await page.goto(route);
      const result = await new AxeBuilder({ page }).analyze();

      expect(
        result.violations.map((violation) => ({
          id: violation.id,
          targets: violation.nodes.map((node) => node.target),
        })),
      ).toEqual([]);
    }
  });
}
