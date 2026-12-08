import { test } from "node:test";
import assert from "node:assert/strict";
import { documentationSection, prepareAnalyticsEvent } from "./catalog.ts";

await test("analytics accepts only catalog events and excludes provider-added personal metadata", () => {
  const result = prepareAnalyticsEvent({
    event: "docs.content.copied",
    properties: {
      kind: "page",
      source: "docs",
      token: "public",
      $current_url: "https://barrel.codes/docs/?secret=true",
      email: "private@example.com",
      text: "private",
    },
  });

  assert.deepEqual(result?.properties, { kind: "page", source: "docs", token: "public" });
  assert.equal(prepareAnalyticsEvent({ event: "$autocapture", properties: {} }), null);
});

await test("route analytics emits bounded categories rather than customer-controlled paths", () => {
  assert.equal(documentationSection("/docs/sdk/electron/?secret=true"), "sdk");
  assert.equal(documentationSection("/docs/"), "start");
  assert.equal(documentationSection("/docs/getting-started/choose-your-integration/"), "start");
  assert.equal(documentationSection("/docs/private-customer-name/"), "other");
});

await test("cookieless hashing inputs survive analytics privacy filtering", () => {
  const event = prepareAnalyticsEvent({
    event: "docs.search.opened",
    properties: {
      $raw_user_agent: "browser",
      $host: "barrel.codes",
      distinct_id: "$posthog_cookieless",
      $current_url: "https://barrel.codes/docs/?secret=true",
    },
  });

  assert.equal(event?.properties["$raw_user_agent"], "browser");
  assert.equal(event?.properties["$host"], "barrel.codes");
  assert.equal(event?.properties["distinct_id"], "$posthog_cookieless");
  assert.equal(event?.properties["$current_url"], undefined);
});
