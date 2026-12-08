import type { CollectionEntry } from "astro:content";

export function markdownPath(id: string): string {
  return "/docs/" + (id || "index") + ".md";
}

export function articleMarkdown(
  entry: Pick<CollectionEntry<"docs">, "body"> & {
    data: Pick<CollectionEntry<"docs">["data"], "title" | "description">;
  },
): string {
  return (
    "# " +
    entry.data.title +
    "\n\n" +
    (entry.data.description ? entry.data.description + "\n\n" : "") +
    (entry.body ?? "")
  );
}
