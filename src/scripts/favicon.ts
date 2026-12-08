import { guardBrowserCallback } from "../lib/browser";

const preference = matchMedia("(prefers-color-scheme: dark)");

const updateFavicon = guardBrowserCallback("favicon update", () => {
  const icon = document.querySelector<HTMLLinkElement>('link[rel~="icon"]');

  if (!icon) return;

  const next = icon.cloneNode(true);

  if (!(next instanceof HTMLLinkElement)) return;

  next.rel = "icon";
  next.type = "image/png";
  next.sizes.value = "96x96";
  next.href = preference.matches ? "/docs/favicon-dark-96x96.png" : "/docs/favicon-96x96.png";
  icon.replaceWith(next);
});

preference.addEventListener("change", updateFavicon);
document.addEventListener("astro:page-load", updateFavicon);
updateFavicon();
