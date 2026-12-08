# Barrel Docs

[![CI](https://github.com/barrelsystems/docs/actions/workflows/ci.yml/badge.svg)](https://github.com/barrelsystems/docs/actions/workflows/ci.yml)
[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)

Barrel's public documentation site, built with Astro + Starlight, Tailwind, and scoped GSAP motion, served at the root
product domain under `/docs`.

## Commands

| Command               | Action                                                                                                         |
| :-------------------- | :------------------------------------------------------------------------------------------------------------- |
| `pnpm install`        | Install dependencies                                                                                           |
| `pnpm dev`            | Start the local dev server                                                                                     |
| `pnpm build`          | Type-check content and build the production site                                                               |
| `pnpm preview`        | Preview the build locally                                                                                      |
| `pnpm test`           | Run unit and privacy-policy tests                                                                              |
| `pnpm test:browser`   | Run browser interactions and responsive checks (install Chromium with `pnpm exec playwright install chromium`) |
| `pnpm lint`           | Lint                                                                                                           |
| `pnpm format:check`   | Check formatting                                                                                               |
| `pnpm check:spelling` | Spell-check page content                                                                                       |
| `pnpm check:links`    | Check links in the built site                                                                                  |
| `pnpm check:snippets` | Validate fenced TypeScript, JSON, and shell code blocks in content                                             |
| `pnpm cf:deploy`      | Deploy the built site as a Cloudflare Worker (CI only)                                                         |

## Structure

```
.
├── src/content/docs/   # pages, grouped by sidebar section
├── astro.config.mjs    # Starlight config; base must stay "/docs"
└── wrangler.jsonc       # Cloudflare Worker (static assets) config
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Participation is governed by our
[Code of Conduct](CODE_OF_CONDUCT.md).

## License

[Apache License 2.0](LICENSE).

## Optional telemetry

Copy `.env.example` to `.env.local` to configure browser diagnostics and anonymous analytics. Both are disabled when their public ingestion identifiers are absent, and during development. Analytics records documentation categories, search opens/result navigation, successful copies and console links; search terms, copied content, replay and account identities are excluded.

Production builds read the corresponding GitHub Actions variables. Source-map upload uses the deployment-only `SENTRY_AUTH_TOKEN` secret plus `SENTRY_ORG` and `SENTRY_PROJECT` variables. The upload token is never bundled, and source maps are removed from public output. These are build-time settings: changing them requires a fresh build.

Build-time dependency fixes are recorded in [patches](patches/README.md). The production diagnostics build requires its upload configuration; uploads fail the build on error, and source maps stay out of the deployed assets.
