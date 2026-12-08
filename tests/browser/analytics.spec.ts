import { devices, expect, test } from "@playwright/test";

// Exercise the human-visitor path without changing the SDK's production bot filter.
test.use({ launchOptions: { args: ["--disable-blink-features=AutomationControlled"] } });

// Preview interactions must never enter production analytics. Event payload validation
// and sensitive-property filtering are exercised independently by catalog tests.
test("analytics stays silent off the production hostname, even through tracked interactions", async ({
  page,
  context,
}) => {
  const cdp = await context.newCDPSession(page);
  const version = context.browser()?.version().split(".")[0];

  if (!version) throw new Error("Browser version is unavailable");

  await cdp.send("Network.setUserAgentOverride", {
    userAgent: devices["Desktop Chrome"].userAgent,
    userAgentMetadata: {
      brands: [{ brand: "Chromium", version }],
      platform: "Windows",
      platformVersion: "10.0.0",
      architecture: "x86",
      model: "",
      mobile: false,
    },
  });
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  let posthogRequests = 0;

  await page.route("https://**.i.posthog.com/**", (route) => {
    posthogRequests += 1;

    return route.fulfill({ status: 200, contentType: "application/json", body: "{}" });
  });
  await page.route("https://*.ingest.us.sentry.io/**", (route) =>
    route.fulfill({ status: 200, body: "{}" }),
  );
  await page.goto("");
  await page.locator('.docs-navigation a[href="/docs/sdk/electron/"]').click();
  await page.locator("barrel-copy-page button").click();
  await expect(page.locator("[data-copy-label]")).toHaveText("Copied");
  await page.locator(".expressive-code .copy button").first().click();
  await page.waitForTimeout(500);
  expect(posthogRequests).toBe(0);
});
