// @ts-check
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";

// Served at the root product domain under /docs (a Workers Route), not its
// own subdomain — every internal link and asset must resolve under this base.
const base = "/docs";

// https://astro.build/config
export default defineConfig({
  site: "https://barrel.codes",
  base,
  // The Workers Route forwards the full /docs/* path uninstripped, and
  // Cloudflare's static-assets layer matches it against files on disk —
  // base alone only rewrites links, so the build output must physically
  // live under a matching docs/ subdirectory.
  outDir: "./dist/docs",
  integrations: [
    starlight({
      title: "Barrel Docs",
      social: [{ icon: "github", label: "GitHub", href: "https://github.com/barrelsystems" }],
      sidebar: [
        {
          label: "Getting started",
          items: [{ autogenerate: { directory: "getting-started" } }],
        },
        {
          label: "Using Barrel",
          items: [{ autogenerate: { directory: "using-barrel" } }],
        },
        {
          label: "Integrate with Barrel",
          items: [{ autogenerate: { directory: "integrate" } }],
        },
      ],
    }),
  ],
});
