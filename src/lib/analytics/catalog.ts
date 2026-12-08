import * as Schema from "effect/Schema";

const section = Schema.Literals([
  "start",
  "release-intelligence",
  "sdk",
  "tools",
  "platform",
  "reference",
  "other",
]);

export const documentationEvents = {
  "docs.page.viewed": Schema.Struct({ section }),
  "docs.search.opened": Schema.Struct({}),
  "docs.search.result_opened": Schema.Struct({ section }),
  "docs.content.copied": Schema.Struct({ kind: Schema.Literals(["page", "code"]) }),
  "docs.console.opened": Schema.Struct({ section }),
};

export type DocumentationEvent = keyof typeof documentationEvents;
export type DocumentationProperties<E extends DocumentationEvent> =
  (typeof documentationEvents)[E]["Type"];

const topLevelSections = ["release-intelligence", "sdk", "tools", "platform", "reference"] as const;

function isTopLevelSection(segment: string): segment is (typeof topLevelSections)[number] {
  return (topLevelSections as readonly string[]).includes(segment);
}

export function documentationSection(path: string) {
  const segment = path.split("/").filter(Boolean)[1];

  if (!segment || segment === "getting-started") return "start";
  if (isTopLevelSection(segment)) return segment;

  return "other";
}

const protocolProperties = new Set([
  "distinct_id",
  "$device_id",
  "$user_id",
  "$raw_user_agent",
  "$is_identified",
  "$anon_distinct_id",
  "$session_id",
  "$window_id",
  "$lib",
  "$lib_version",
  "$insert_id",
  "$time",
  "$host",
  "$cookieless_mode",
  "$process_person_profile",
  "token",
]);

export function prepareAnalyticsEvent(event: {
  event: string;
  properties: Record<string, unknown>;
}) {
  const definition = Object.entries(documentationEvents).find(
    ([name]) => name === event.event,
  )?.[1];

  if (!definition) return null;

  return {
    ...event,
    properties: Object.fromEntries(
      Object.entries(event.properties).filter(
        ([key]) =>
          key === "source" || Object.hasOwn(definition.fields, key) || protocolProperties.has(key),
      ),
    ),
  };
}
