import { guardBrowserCallback } from "../lib/browser";

// Keep the sidebar's native scroll position by updating selection without replacing its content.
document.addEventListener(
  "astro:before-swap",
  guardBrowserCallback("sidebar navigation sync", (event) => {
    const incoming = new Map(
      [...event.newDocument.querySelectorAll<HTMLAnchorElement>(".docs-navigation a")].map(
        (link) => [link.getAttribute("href"), link.getAttribute("aria-current")],
      ),
    );

    for (const link of document.querySelectorAll<HTMLAnchorElement>(".docs-navigation a")) {
      const current = incoming.get(link.getAttribute("href"));

      if (!current) {
        link.removeAttribute("aria-current");
        continue;
      }

      link.setAttribute("aria-current", current);

      for (let parent = link.parentElement; parent; parent = parent.parentElement) {
        if (parent instanceof HTMLDetailsElement) parent.open = true;
      }
    }
  }),
);
