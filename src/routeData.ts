import { defineRouteMiddleware } from "@astrojs/starlight/route-data";
import { markdownPath } from "./lib/markdown";

export const onRequest = defineRouteMiddleware((context) => {
  const { entry, head } = context.locals.starlightRoute;

  const socialImage = import.meta.env["PUBLIC_SOCIAL_IMAGE_URL"];
  const card = head.find(({ attrs }) => attrs?.["name"] === "twitter:card");

  if (card?.attrs) card.attrs["content"] = socialImage ? "summary_large_image" : "summary";

  if (socialImage) {
    head.push({ tag: "meta", attrs: { property: "og:image", content: socialImage } });
    head.push({ tag: "meta", attrs: { name: "twitter:image", content: socialImage } });
  }

  if (entry.id === "404") return;

  const canonical = new URL(context.url.pathname, "https://barrel.codes").href;

  head.push({
    tag: "link",
    attrs: {
      rel: "alternate",
      type: "text/markdown",
      href: "https://barrel.codes" + markdownPath(entry.id),
      title: "Markdown",
    },
  });
  head.push({
    tag: "script",
    attrs: { type: "application/ld+json" },
    content: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "TechArticle",
      headline: entry.data.title,
      description: entry.data.description,
      url: canonical,
      inLanguage: "en",
      publisher: { "@type": "Organization", name: "Barrel", url: "https://barrel.codes" },
      // A literal \\u003c escape (not the "<" character itself, which \u003c
      // evaluates to) stops a title/description containing "</script>" from
      // closing this element early; JSON.parse reads it back as "<".
    }).replaceAll("<", "\\u003c"),
  });
});
