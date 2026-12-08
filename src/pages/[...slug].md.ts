import { getCollection } from "astro:content";
import type { CollectionEntry } from "astro:content";
import type { GetStaticPathsResult, APIContext } from "astro";
import { articleMarkdown } from "../lib/markdown";

export async function getStaticPaths(): Promise<GetStaticPathsResult> {
  const pages = await getCollection("docs", ({ data, id }) => !data.draft && id !== "404");

  return pages.map((entry) => ({ params: { slug: entry.id || "index" }, props: { entry } }));
}

export function GET({ props }: APIContext<{ entry: CollectionEntry<"docs"> }>) {
  return new Response(articleMarkdown(props.entry), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "X-Robots-Tag": "noindex" },
  });
}
