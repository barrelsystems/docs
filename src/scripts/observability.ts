import { guardBrowserCallback, runBrowserEffect, runClientEffect } from "../lib/browser";
import { initializeDiagnostics } from "../lib/diagnostics/client";
import { initializeAnalytics, trackDocumentation } from "../lib/analytics/client";
import { documentationSection } from "../lib/analytics/catalog";

runBrowserEffect(initializeDiagnostics());
// Optional analytics failures must not become product failures or recursively report themselves,
// so this deliberately bypasses runBrowserEffect/reportBrowserError.
// oxlint-disable-next-line promise/prefer-await-to-then -- synchronous framework entrypoint
runClientEffect(initializeAnalytics()).catch((error: unknown) => console.warn(error));

document.addEventListener("astro:page-load", () => {
  trackDocumentation("docs.page.viewed", { section: documentationSection(location.pathname) });
});

document.addEventListener(
  "click",
  guardBrowserCallback("documentation console-link tracking", (event) => {
    if (!(event.target instanceof Element)) return;

    const link = event.target.closest<HTMLAnchorElement>('a[href="https://console.barrel.codes"]');

    if (link)
      trackDocumentation("docs.console.opened", {
        section: documentationSection(location.pathname),
      });
  }),
);

// The code renderer owns clipboard feedback; observe its confirmed success rather than button intent.
const copies = new MutationObserver(
  guardBrowserCallback("documentation copy-feedback tracking", (records) => {
    for (const record of records) {
      if (
        record.target instanceof Element &&
        record.target.matches(".expressive-code .feedback.show")
      )
        trackDocumentation("docs.content.copied", { kind: "code" });
    }
  }),
);

copies.observe(document.documentElement, {
  subtree: true,
  attributes: true,
  attributeFilter: ["class"],
});
