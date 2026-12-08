import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  // Browser regressions must not pollute production analytics or error dashboards.
  for (const pattern of ["https://*.ingest.us.sentry.io/**", "https://us.i.posthog.com/**"])
    await page.route(pattern, (route) =>
      route.fulfill({ status: 200, contentType: "application/json", body: "{}" }),
    );
});

test("setup guides retain visible list markers and labeled code steps", async ({ page }) => {
  await page.goto("sdk/electron/");
  expect(
    await page
      .locator(".sl-markdown-content > ul")
      .first()
      .evaluate((element) => getComputedStyle(element).listStyleType),
  ).toBe("disc");
  await expect(page.locator(".guide-steps > li")).toHaveCount(3);
  await expect(
    page.locator(".expressive-code .header").filter({ hasText: "Main process" }),
  ).toBeVisible();
});

test("quickstart presents one setup choice and aligns its guide cards", async ({ page }) => {
  await page.goto("release-intelligence/quickstart/");
  await expect(page.locator(".sdk-choices > a")).toHaveCount(3);
  const positions = await page
    .locator(".sdk-choices strong")
    .evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().top));

  expect(new Set(positions).size).toBe(1);
  await expect(page.locator(".sl-markdown-content h2")).toHaveCount(3);
});

test("code frame headers use the same quiet surface as their contents", async ({ page }) => {
  await page.goto("sdk/electron/");
  expect(
    await page
      .locator(".expressive-code .header")
      .first()
      .evaluate((element) => getComputedStyle(element).backgroundImage),
  ).toBe("none");
});

test("code copy feedback resets to its original state", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("sdk/electron/");
  const button = page.locator(".expressive-code .copy button").first();

  await button.click();
  await expect
    .poll(() => button.evaluate((element) => getComputedStyle(element, "::after").content))
    .toBe('"Copied"');
  await expect
    .poll(() => button.evaluate((element) => getComputedStyle(element, "::after").content))
    .toBe('"Copy"');
});

test("section and subsection spacing separates topics and keeps their content close", async ({
  page,
}) => {
  await page.goto("sdk/electron/");
  const sections = await page
    .locator(".sl-markdown-content > .sl-heading-wrapper.level-h2")
    .evaluateAll((headings) =>
      headings.map((heading) => {
        const previous = heading.previousElementSibling;
        const next = heading.nextElementSibling;
        const box = heading.getBoundingClientRect();

        return {
          above: previous ? Math.round(box.top - previous.getBoundingClientRect().bottom) : null,
          below: next ? Math.round(next.getBoundingClientRect().top - box.bottom) : null,
        };
      }),
    );

  for (const section of sections) {
    if (section.above !== null) expect(section.above).toBe(28);
    if (section.below !== null) expect(section.below).toBe(12);
  }

  const steps = await page
    .locator(".guide-steps .sl-heading-wrapper.level-h3")
    .evaluateAll((headings) =>
      headings.map((heading) => {
        const next = heading.nextElementSibling;

        return {
          margin: getComputedStyle(heading).marginTop,
          below: next
            ? Math.round(next.getBoundingClientRect().top - heading.getBoundingClientRect().bottom)
            : null,
        };
      }),
    );

  for (const step of steps) {
    expect(step.margin).toBe("0px");
    expect(step.below).toBe(12);
  }
});

test("note and warning boxes preserve deliberate padding, title separation and type roles", async ({
  page,
}) => {
  await page.goto("release-intelligence/first-release/");
  const callouts = await page.locator(".starlight-aside").evaluateAll((elements) =>
    elements.map((element) => {
      const title = element.querySelector(".starlight-aside__title");
      const content = element.querySelector(".starlight-aside__content");
      const icon = element.querySelector(".starlight-aside__icon");
      const style = getComputedStyle(element);

      return {
        padding: style.padding,
        gap:
          title && content
            ? Math.round(content.getBoundingClientRect().top - title.getBoundingClientRect().bottom)
            : -1,
        titleWeight: title && getComputedStyle(title).fontWeight,
        bodyWeight: content && getComputedStyle(content).fontWeight,
        bodySize: content && getComputedStyle(content).fontSize,
        iconColor: icon && getComputedStyle(icon).color,
        accent: style.borderLeftColor,
      };
    }),
  );

  expect(callouts).toHaveLength(2);

  for (const callout of callouts) {
    expect(callout.padding).toBe("16px");
    expect(callout.gap).toBe(8);
    expect(callout.titleWeight).toBe("600");
    expect(callout.bodyWeight).toBe("400");
    expect(callout.bodySize).toBe("13px");
    expect(callout.iconColor).toBe(callout.accent);
  }
});

test("reading fonts remain distinct from interface controls and code", async ({ page }) => {
  await page.goto("sdk/electron/");
  const roles = await page.evaluate(() => {
    const family = (selector: string) => {
      const element = document.querySelector(selector);

      return element ? getComputedStyle(element).fontFamily : "";
    };

    return {
      prose: family(".sl-markdown-content > p"),
      heading: family("h1"),
      navigation: family(".docs-nav-link"),
      control: family("barrel-copy-page button"),
      code: family(".expressive-code code"),
    };
  });

  expect(roles.prose).toContain("Host Grotesk");
  expect(roles.heading).toContain("Host Grotesk");
  expect(roles.navigation).toContain("Quattro");
  expect(roles.control).toContain("Quattro");
  expect(roles.code).toContain("Mono");
});

test("native scroll areas use branded ink and respect forced colors", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 760 });
  await page.goto("sdk/electron/");
  const sidebar = page.locator(".sidebar-pane");
  const code = page.locator(".sl-markdown-content pre").first();

  for (const area of [sidebar, code, page.locator(".right-sidebar")]) {
    await expect(area).toHaveCSS("scrollbar-width", "thin");
    const resting = await area.evaluate((element) => getComputedStyle(element).scrollbarColor);

    expect(resting).not.toBe("auto");
    await area.hover();
    const engaged = await area.evaluate((element) => getComputedStyle(element).scrollbarColor);

    expect(engaged).not.toBe(resting);
    await page.mouse.move(0, 0);
  }

  await page.emulateMedia({ forcedColors: "active" });
  await expect(sidebar).toHaveCSS("scrollbar-width", "auto");
  await expect(sidebar).toHaveCSS("scrollbar-color", "auto");
});
