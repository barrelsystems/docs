---
title: "Use the CLI"
description: "Register builds and manage rollouts from your terminal or CI."
---

The CLI works with artifacts you have already built, signed, and hosted. It calculates their size and checksum and registers their metadata with Barrel.

## Install

### macOS

Homebrew is the recommended path on macOS:

```sh
brew install barrelsystems/tap/barrel
```

### Linux or macOS shell

Use the verified installer:

```sh
curl -fsSL https://barrel.codes/install.sh | sh
```

### Windows

Run this in PowerShell:

```powershell
irm https://barrel.codes/install.ps1 | iex
```

### npm

Install the same CLI through the npm registry:

```sh
npm install --global @barrel-kit/cli@0.1.0-beta.1
```

The installers verify downloads before installing the CLI. Follow their PATH instructions if your terminal cannot find `barrel`.

## Sign in locally

```sh
barrel login
barrel --version
```

Complete sign-in in your browser. Later commands reuse that session. Run `barrel logout` when you want to clear local sign-in and attempt remote revocation.

## Authenticate in CI

Store a project-scoped Service Token in your CI secret store as `BARREL_SERVICE_TOKEN`.

:::caution[Keep CI authentication explicit]
Use a clean runner without a saved personal session. A local signed-in session takes precedence over the environment token.
:::

## Register and control releases

Follow [Your first release](/docs/release-intelligence/first-release/) for single-artifact and multi-artifact registration. Use [rollout controls](/docs/release-intelligence/rollout-controls/) to change a ramp or apply and Lift a Hold.

Add `--output json` for structured results. Diagnostics go to stderr and failures use nonzero exit codes. Use `barrel --help` and command-specific help for all available flags.

## Framework plugins and stdin

A build plugin can pass the artifact array through stdin with `--artifacts -`; it does not need to save a temporary manifest. Paths supplied this way resolve from the working directory. Pass JSON through the child process's stdin rather than building a shell command from artifact values.

For the complete configuration and command reference, see the [CLI README](https://github.com/barrelsystems/cli/tree/v0.1.0-beta.1).
