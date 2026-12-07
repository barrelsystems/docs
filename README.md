# Barrel Docs

[![CI](https://github.com/barrelsystems/docs/actions/workflows/ci.yml/badge.svg)](https://github.com/barrelsystems/docs/actions/workflows/ci.yml)
[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)

Barrel's public documentation site — Astro + Starlight, served at the root
product domain under `/docs`.

## Commands

| Command                 | Action                                                 |
| :---------------------- | :----------------------------------------------------- |
| `pnpm install`          | Install dependencies                                   |
| `pnpm dev`              | Start the local dev server                             |
| `pnpm build`            | Type-check content and build the production site       |
| `pnpm preview`          | Preview the build locally                              |
| `pnpm lint`             | Lint                                                   |
| `pnpm format:check`     | Check formatting                                       |
| `pnpm check:spelling`   | Spell-check page content                               |
| `pnpm check:docs-links` | Check links in source Markdown                         |
| `pnpm check:links`      | Check links in the built site                          |
| `pnpm cf:deploy`        | Deploy the built site as a Cloudflare Worker (CI only) |

## Structure

```
.
├── src/content/docs/   — pages, grouped by sidebar section
├── astro.config.mjs    — Starlight config; base must stay "/docs"
└── wrangler.jsonc       — Cloudflare Worker (static assets) config
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Participation is governed by our
[Code of Conduct](CODE_OF_CONDUCT.md).

## License

[Apache License 2.0](LICENSE).
