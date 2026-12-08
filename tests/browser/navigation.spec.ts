import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  // Browser regressions must not pollute production analytics or error dashboards.
  for (const pattern of ["https://*.ingest.us.sentry.io/**", "https://us.i.posthog.com/**"])
    await page.route(pattern, (route) =>
      route.fulfill({ status: 200, contentType: "application/json", body: "{}" }),
    );
});

test("desktop article clears navigation and header controls share a baseline", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("");
  const geometry = await page.evaluate(() => {
    const nav = document.querySelector(".sidebar-pane")?.getBoundingClientRect();
    const article = document.querySelector("h1")?.getBoundingClientRect();
    const search = document
      .querySelector('[aria-keyshortcuts="Meta+K Control+K"]')
      ?.getBoundingClientRect();
    const consoleLink = document.querySelector(".console-link")?.getBoundingClientRect();

    return {
      navRight: nav?.right ?? 0,
      articleLeft: article?.left ?? 0,
      searchY: search?.y,
      consoleY: consoleLink?.y,
      searchHeight: search?.height,
      consoleHeight: consoleLink?.height,
    };
  });

  expect(geometry.articleLeft).toBeGreaterThan(geometry.navRight);
  expect(geometry.searchY).toBe(geometry.consoleY);
  expect(geometry.searchHeight).toBe(geometry.consoleHeight);
});

test("sidebar navigation preserves the document and its native reading position", async ({
  page,
}) => {
  await page.goto("");
  await page.evaluate(() => {
    Reflect.set(window, "__docsNavigationProof", "same-document");
  });
  await page.locator('.docs-navigation a[href="/docs/sdk/electron/"]').click();
  await expect(page).toHaveURL(/\/docs\/sdk\/electron\//);
  await expect(page.locator("h1")).toHaveText("Connect an Electron app");
  expect(
    await page.evaluate(() => {
      const proof: unknown = Reflect.get(window, "__docsNavigationProof");

      return typeof proof === "string" ? proof : null;
    }),
  ).toBe("same-document");
});

test("page formats dismiss with Escape and keep focus on their trigger", async ({ page }) => {
  await page.goto("");
  await page.getByLabel("Page formats").click();
  await expect(page.getByRole("menuitem", { name: "View as Markdown" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menuitem", { name: "View as Markdown" })).not.toBeVisible();
  await expect(page.getByLabel("Page formats")).toBeFocused();
});

test("expanded navigation keeps group labels and links aligned", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("");
  await page.locator(".docs-nav-fold > summary").filter({ hasText: "Reference" }).click();
  await page.locator(".docs-nav-fold > summary").filter({ hasText: "Platform" }).click();
  const measurements = await page.evaluate(() => {
    const heading = document.querySelector(".docs-nav-group h2");
    const link = document.querySelector(".docs-nav-group a");
    const foldedLink = document.querySelector(".docs-nav-fold a");
    const summary = document.querySelector(".docs-nav-fold summary");
    const inset = (element: Element | null) =>
      element
        ? element.getBoundingClientRect().left + parseFloat(getComputedStyle(element).paddingLeft)
        : -1;

    return {
      heading: inset(heading),
      link: inset(link),
      summary: inset(summary),
      foldedLink: inset(foldedLink),
      rowHeight: link?.getBoundingClientRect().height,
    };
  });

  expect(measurements.link).toBe(measurements.heading + 12);
  expect(measurements.foldedLink).toBe(measurements.summary + 12);
  expect(measurements.rowHeight).toBe(32);
});

test("page formats popup never shifts the article and stays anchored", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("");
  const before = await page.locator("h1").boundingBox();

  await page.getByLabel("Page formats").click();
  await expect(page.getByRole("menuitem", { name: "View as Markdown" })).toBeVisible();
  const after = await page.locator("h1").boundingBox();

  expect(after?.y).toBe(before?.y);
});

test("mobile contents uses an anchored keyboard menu without shifting the article", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("sdk/electron/");
  const before = await page.locator("h1").boundingBox();

  await page.getByRole("button", { name: "On this page" }).click();
  await expect(page.getByRole("menuitem", { name: "Before you start", exact: true })).toBeVisible();
  expect((await page.locator("h1").boundingBox())?.y).toBe(before?.y);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "On this page" })).toBeFocused();
});

test("menu corners remain outside the scrollable content", async ({ page }) => {
  await page.goto("");
  await page.getByLabel("Page formats").click();
  const menu = page.getByRole("menu");

  await expect(menu).toBeVisible();
  expect(await menu.evaluate((element) => getComputedStyle(element).overflow)).toBe("visible");
});

test("mobile contents selection scrolls to its section", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("sdk/electron/");
  await page.getByRole("button", { name: "On this page" }).click();
  await page.getByRole("menuitem", { name: "Check your connection", exact: true }).click();
  await expect(page).toHaveURL(/#check-your-connection$/);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
  await expect(page.getByRole("menu")).not.toBeVisible();
});

test("mobile navigation remains clickable and its header hides scrolled article text", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("sdk/electron/");
  await page.evaluate(() => scrollTo(0, 700));
  expect(
    await page
      .locator(".page > .header")
      .evaluate((element) => getComputedStyle(element).backgroundColor),
  ).toBe("rgb(8, 13, 12)");
  await page.locator(".sl-menu-button").click();
  await expect(page.locator(".sidebar-pane")).toBeVisible();
  await page.locator('.docs-navigation a[href="/docs/sdk/tauri/"]').click();
  await expect(page).toHaveURL(/\/sdk\/tauri\//);
});

test("SDK switches preserve sidebar nodes and never reset its scroll position", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 760 });
  await page.goto("sdk/electron/");
  const starting = await page.locator(".sidebar-pane").evaluate((element) => {
    element.scrollTop = 80;
    Reflect.set(window, "sidebarContentProof", element.firstElementChild);
    const positions: number[] = [];

    Reflect.set(window, "sidebarScrollProof", positions);
    element.addEventListener("scroll", () => positions.push(element.scrollTop));

    return element.scrollTop;
  });

  for (const target of ["tauri", "swift", "electron"]) {
    await page.locator('.docs-navigation a[href="/docs/sdk/' + target + '/"]').click();
    await expect(page).toHaveURL(new RegExp("/sdk/" + target + "/$"));
    expect(
      await page
        .locator(".sidebar-pane")
        .evaluate(
          (element) => element.firstElementChild === Reflect.get(window, "sidebarContentProof"),
        ),
    ).toBe(true);
    await expect(
      page.locator('.docs-navigation a[href="/docs/sdk/' + target + '/"]'),
    ).toHaveAttribute("aria-current", "page");
  }

  await page.goBack();
  await expect(page.locator('.docs-navigation a[href="/docs/sdk/swift/"]')).toHaveAttribute(
    "aria-current",
    "page",
  );
  await page.goForward();
  await expect(page.locator('.docs-navigation a[href="/docs/sdk/electron/"]')).toHaveAttribute(
    "aria-current",
    "page",
  );

  expect(await page.locator(".sidebar-pane").evaluate((element) => element.scrollTop)).toBeCloseTo(
    starting,
    0,
  );
  const positions = await page.evaluate(() => {
    const proof: unknown = Reflect.get(window, "sidebarScrollProof");

    return Array.isArray(proof) &&
      proof.every((value): value is number => typeof value === "number")
      ? proof
      : [];
  });

  expect(positions.every((value) => value >= starting - 1)).toBe(true);
});

test("mobile header icons stay centered with one consistent gap", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("");

  for (const expanded of [false, true]) {
    if (expanded) await page.locator(".sl-menu-button").click();
    const geometry = await page.evaluate(() => {
      const selectors = ['[aria-keyshortcuts="Meta+K Control+K"]', ".sl-menu-button"];

      return selectors.map((selector) => {
        const button = document.querySelector(selector);
        const rect = button?.getBoundingClientRect();
        const icon = [...(button?.querySelectorAll("svg") ?? [])]
          .find((item) => item.getBoundingClientRect().width > 0)
          ?.getBoundingClientRect();

        return {
          left: rect?.left ?? 0,
          right: rect?.right ?? 0,
          y: rect?.y ?? 0,
          dx: rect && icon ? Math.abs(rect.x + rect.width / 2 - icon.x - icon.width / 2) : 100,
          dy: rect && icon ? Math.abs(rect.y + rect.height / 2 - icon.y - icon.height / 2) : 100,
        };
      });
    });
    const [search, menu] = geometry;

    expect(search).toBeDefined();
    expect(menu).toBeDefined();
    if (!search || !menu) throw new Error("Header controls are missing");

    expect(menu.dx).toBeLessThan(1);
    expect(menu.dy).toBeLessThan(1);
    expect(search.dy).toBeLessThan(1);
    expect(menu.left - search.right).toBe(12);
    expect(menu.y).toBe(search.y);
  }
});
