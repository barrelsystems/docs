# Third-party licenses

This repo builds a static site; its `dependencies` (Astro, Starlight, Sharp)
run only at build time and are not redistributed — the deployed output is
generated HTML/CSS/JS, not a bundle containing their source. Development-only
tooling (lint, format, link/spell checking, deploy) isn't distributed either
and isn't listed here.

If a dependency ever ships code directly into the built output beyond what
the Astro/Starlight build process already generates, regenerate this file
with `pnpm licenses list --prod`.
