# Contributing

Thanks for your interest in improving Barrel's documentation site.

## Reporting a bug or requesting a page

Open a [GitHub issue](https://github.com/barrelsystems/docs/issues). For a
broken page or incorrect content, link the page and describe what's wrong.
For a new page or section, describe the use case before the proposed content.

## Local development setup

This repo uses [pnpm](https://pnpm.io). From the repo root:

```sh
pnpm install
```

Start the dev server:

```sh
pnpm dev
```

Build the production site:

```sh
pnpm build
```

Preview the built output:

```sh
pnpm preview
```

## Running checks before opening a PR

Run these before opening a PR; CI runs the same checks:

```sh
pnpm format:check
pnpm lint
pnpm check:spelling
pnpm test
pnpm build
pnpm exec playwright install chromium
pnpm test:browser
pnpm check:links
```

## Pull request process

Open your PR against `master`, not `main`. Keep PRs focused on a single
change, and explain the "why" in the description, not just the "what".
Page copy and docs-only UI components follow the approved design file. See
[AGENTS.md](AGENTS.md).

## Code of conduct

Participation in this project is governed by our [Code of Conduct](CODE_OF_CONDUCT.md).
