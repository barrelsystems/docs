import { getCollection } from "astro:content";
import type { CollectionEntry } from "astro:content";
import { markdownPath } from "../lib/markdown";

// Mirrors astro.config.mjs's sidebar group order, so the AI-readable index groups
// pages the same way a human reader's navigation does.
const sections: ReadonlyArray<readonly [string, string]> = [
  ["release-intelligence", "Release Intelligence"],
  ["sdk", "SDKs"],
  ["tools", "Tools"],
  ["reference", "Reference"],
  ["platform", "Platform"],
];

// The sidebar puts this one tools-prefixed page under Reference, beside the
// generated API — a prefix match alone can't express that one exception.
const sectionOverrides: Record<string, string> = { "tools/api": "Reference" };

function sectionLabel(id: string): string {
  return (
    sectionOverrides[id] ?? sections.find(([prefix]) => id.startsWith(prefix))?.[1] ?? "Start here"
  );
}

function listLink(entry: CollectionEntry<"docs">): string {
  const description = entry.data.description ? ": " + entry.data.description : "";

  return (
    "- [" + entry.data.title + "](https://barrel.codes" + markdownPath(entry.id) + ")" + description
  );
}

export async function GET() {
  const pages = await getCollection(
    "docs",
    // TypeDoc's generated leaf pages (functions, classes, ...) have no hand-written
    // description and would flood a curated index; the API's own root page stands for them.
    ({ data, id }) => !data.draft && id !== "404" && !id.startsWith("reference/electron/"),
  );
  const grouped = new Map<string, CollectionEntry<"docs">[]>();

  for (const entry of pages.sort((a, b) => a.id.localeCompare(b.id))) {
    const label = sectionLabel(entry.id);

    grouped.set(label, [...(grouped.get(label) ?? []), entry]);
  }

  const body = ["Start here", ...sections.map(([, label]) => label)]
    .filter((label) => grouped.has(label))
    .map((label) => "## " + label + "\n\n" + (grouped.get(label) ?? []).map(listLink).join("\n"))
    .join("\n\n");

  return new Response(
    "# Barrel\n\n> Documentation for Barrel’s desktop application infrastructure. Published SDKs and CLI: 0.1.0-beta.1.\n\n" +
      body +
      "\n",
    {
      headers: { "Content-Type": "text/plain; charset=utf-8", "X-Robots-Tag": "noindex" },
    },
  );
}
