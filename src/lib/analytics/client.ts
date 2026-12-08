import * as Effect from "effect/Effect";
import * as Schema from "effect/Schema";
import type { PostHog } from "posthog-js";
import { documentationEvents, prepareAnalyticsEvent } from "./catalog";
import type { DocumentationEvent, DocumentationProperties } from "./catalog";
import { BrowserOperationError } from "../errors";

let client: PostHog | undefined;
let starting = false;
const pending: Array<{ event: DocumentationEvent; properties: object }> = [];
const projectToken = import.meta.env["PUBLIC_POSTHOG_PROJECT_TOKEN"] ?? "";
const apiHost = import.meta.env["PUBLIC_POSTHOG_HOST"] ?? "";

/* oxlint-disable typescript/prefer-optional-chain -- window is undeclared during SSR */
const enabled =
  import.meta.env.PROD &&
  typeof window !== "undefined" &&
  window.location.hostname === "barrel.codes" &&
  Boolean(projectToken) &&
  Boolean(apiHost);

/* oxlint-enable typescript/prefer-optional-chain */

export function trackDocumentation<E extends DocumentationEvent>(
  event: E,
  properties: DocumentationProperties<E>,
) {
  if (!enabled) return;

  const validated = Schema.decodeUnknownOption(documentationEvents[event])(properties);

  if (validated._tag === "None") return;

  if (!client) {
    if (pending.length === 50) pending.shift();

    pending.push({ event, properties: validated.value });

    return;
  }

  try {
    client.capture(event, { ...validated.value, source: "docs" });
  } catch (cause) {
    console.warn("Documentation analytics capture failed", cause);
  }
}

export function initializeAnalytics() {
  if (!enabled || starting) return Effect.void;

  starting = true;

  return Effect.tryPromise({
    try: async () => {
      const { posthog } = await import("posthog-js");

      posthog.init(projectToken, {
        api_host: apiHost,
        cookieless_mode: "always",
        person_profiles: "never",
        persistence: "memory",
        disable_persistence: true,
        disable_surveys: true,
        advanced_disable_feature_flags: true,
        remote_config_refresh_interval_ms: 0,
        request_batching: true,
        disable_external_dependency_loading: true,
        autocapture: false,
        capture_pageview: false,
        capture_pageleave: false,
        capture_exceptions: false,
        capture_performance: false,
        capture_heatmaps: false,
        disable_session_recording: true,
        enable_recording_console_log: false,
        on_request_error: () => console.warn("Documentation analytics delivery failed"),
        before_send: (event) => {
          const prepared = prepareAnalyticsEvent(event);

          if (!prepared) return null;

          event.properties = prepared.properties;
          Reflect.deleteProperty(event, "$set");
          Reflect.deleteProperty(event, "$set_once");

          return event;
        },
      });

      client = posthog;

      for (const item of pending.splice(0))
        client.capture(item.event, { ...item.properties, source: "docs" });
    },
    catch: (cause) => new BrowserOperationError({ operation: "analytics initialization", cause }),
  }).pipe(
    Effect.tapError(() =>
      Effect.sync(() => {
        pending.length = 0;
      }),
    ),
  );
}
