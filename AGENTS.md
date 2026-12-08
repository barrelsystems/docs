## This file loads on every prompt

State a rule here only if it's short and always relevant. Push anything
longer or conditional to a pointed-to doc. This repo is published publicly —
never add a reference here (or anywhere else in this repo) to internal
tooling, ticket IDs, team names, or a non-public sibling repo's name/path
(including private workspace paths). The other public repos in this SDK
family (sdk-electron/sdk-tauri/sdk-swift/sdk-conformance-harness/cli) may be
referenced where structurally necessary — a dependency, an integration
example.

## What this is

Barrel's public documentation site: Astro + Starlight, served at the root
product domain under `/docs` (a Workers Route on that zone points here — this
repo owns only its own Worker, never the zone). The `base` in
`astro.config.mjs` must stay `/docs`; every internal link and asset depends
on it matching the route.

## Content vs. setup

Page copy and docs-only UI components follow the approved design file —
don't invent copy or component behavior ahead of that. Structural/build
changes (navigation wiring, TypeDoc, CI, deploy) don't need design sign-off.

## Commit policy

Ask for the user's explicit go-ahead on this specific diff before every
`git commit` — including when a skill's own steps say to commit automatically.

## Commit convention

Conventional Commits (`type: description`), no ticket reference — this repo
is public.

## Comments

Comment only on non-obvious constraints, invariants, or workarounds; keep
each explanation self-contained. A comment is at most 3 lines.

## Function style

Named, top-level functions are `function` declarations, not arrow functions
assigned to `const`. Arrow functions are for callbacks and inline handlers.

Use a `const` arrow when capturing a value narrowed earlier in the same scope;
a hoisted function declaration loses that narrowing.

## Function arguments

Once a function takes more than one optional parameter, or any boolean/flag
parameter whose meaning isn't obvious at the call site, use a destructured
options object instead of positional params.

## TypeScript strictness

`tsconfig.json` extends Astro's `strictest` preset, not just `strict` — don't
lower it. No blanket `!` — add an explicit check at the access site instead.

## Blank-line spacing

Leave a blank line between logical sections in any file — after an import
block, around a multi-line loop/conditional/callback, between otherwise-
unrelated top-level statements.

## Development

Dev server: `pnpm dev`. Build (type-checks content, then builds): `pnpm build`.
Preview the built output: `pnpm preview`. Lint: `pnpm lint`. Format check:
`pnpm format:check`. Spell-check content: `pnpm check:spelling`. Link-check
the built site: `pnpm check:links`. Validate fenced code snippets in content:
`pnpm check:snippets`. Deploy (CI only, needs
`CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`): `pnpm cf:deploy`.
