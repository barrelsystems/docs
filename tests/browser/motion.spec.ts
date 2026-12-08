import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  // Browser regressions must not pollute production analytics or error dashboards.
  for (const pattern of ["https://*.ingest.us.sentry.io/**", "https://us.i.posthog.com/**"])
    await page.route(pattern, (route) =>
      route.fulfill({ status: 200, contentType: "application/json", body: "{}" }),
    );
});

test("reading motion cleans up after navigation and respects reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("release-intelligence/quickstart/");
  await expect
    .poll(() => page.locator(".main-pane main").evaluate((element) => element.style.transform))
    .toBe("");
  await page.locator('.sdk-choices a[href="/docs/sdk/electron/"]').click();
  await expect(page.locator("h1")).toHaveText("Connect an Electron app");
  await expect
    .poll(() => page.locator(".main-pane main").evaluate((element) => element.style.transform))
    .toBe("");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".main-pane main")).toBeVisible();
  expect(await page.locator(".main-pane main").evaluate((element) => element.style.transform)).toBe(
    "",
  );
});

test("mobile menu and search share enter motion and honor reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("");
  await page.locator(".sl-menu-button").click();
  const menu = page.locator(".sidebar-pane");

  await expect(menu).toHaveCSS("transition-duration", "0.2s");
  await expect(menu).toHaveCSS("transition-property", "opacity, scale, display, overlay");
  await page.keyboard.press("Escape");
  await expect(menu).not.toBeVisible();
  await page.getByRole("button", { name: /^Search(?: documentation)?$/ }).click();
  await expect(page.getByRole("dialog")).toHaveCSS("transition-duration", "0.2s");
  await page.keyboard.press("Escape");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.locator(".sl-menu-button").click();
  await expect(menu).toHaveCSS("transition-property", "none");
});

test("mobile menu visibly interpolates and hands focus to search in one press", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("");
  const transitions = await page.evaluate(async () => {
    const trigger = document.querySelector<HTMLButtonElement>(".sl-menu-button");
    const pane = document.querySelector<HTMLElement>(".sidebar-pane");

    if (!trigger || !pane) throw new Error("Mobile navigation is missing");

    trigger.click();
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
    });

    return pane.getAnimations().map((animation) => ({
      duration: animation.effect?.getComputedTiming().duration,
      opacity:
        animation.effect instanceof KeyframeEffect
          ? animation.effect
              .getKeyframes()
              .map((frame) => frame["opacity"])
              .filter((value) => value !== undefined)
          : [],
    }));
  });

  expect(transitions).toContainEqual({ duration: 200, opacity: ["0", "1"] });
  await page.getByRole("button", { name: /^Search(?: documentation)?$/ }).click();
  await expect(page.locator(".sidebar-pane")).not.toBeVisible();
  await expect(page.getByRole("dialog").getByRole("combobox")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: /^Search(?: documentation)?$/ })).toBeFocused();
});
