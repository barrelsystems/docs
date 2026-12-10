import { getCollection } from "astro:content";

export async function GET() {
  const pages = await getCollection("docs", ({ data, id }) => !data.draft && id !== "404");
  const items = pages
    .map(({ id, data }) => ({
      title: data.title,
      path: "/docs/" + (id && id !== "index" ? id + "/" : ""),
    }))
    .sort((a, b) => a.path.localeCompare(b.path));

  return new Response(JSON.stringify(items), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=600",
      "X-Robots-Tag": "noindex",
    },
  });
}
