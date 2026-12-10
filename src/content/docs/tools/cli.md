---
title: "Use the CLI"
description: "Register releases from your terminal or CI."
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

## Register releases

Follow [Your first release](/docs/release-intelligence/first-release/) for single-artifact and multi-artifact registration. Your native updater feed controls distribution.

Add `--output json` for structured results. Diagnostics go to stderr and failures use nonzero exit codes. Use `barrel --help` and command-specific help for all available flags.

## Framework plugins and stdin

A build plugin can pass the artifact array through stdin with `--artifacts -`; it does not need to save a temporary manifest. Paths supplied this way resolve from the working directory. Pass JSON through the child process's stdin rather than building a shell command from artifact values.

## Set project defaults

Add `barrel.jsonc` in the directory where you run the CLI. Keep credentials out of this file:

```json title="barrel.jsonc"
{
  "projectId": "your-project-id",
  "defaultChannel": "your-channel-id",
  "framework": "electron"
}
```

Flags override these defaults. `framework` accepts `electron`, `tauri` or `sparkle`. When `--version` is omitted, the CLI reads your app's version from `package.json`, `tauri.conf.json` (falling back to `src-tauri/Cargo.toml`), or `Info.plist`, respectively. Pass `--version` explicitly when registering a build from another directory.

## Promote or delete a registration

These commands follow current source. Check that your installed CLI exposes them with `barrel release --help`.

```sh
barrel release promote "$BARREL_RELEASE_ID" --to-channel "$BARREL_CHANNEL_ID"
barrel release delete "$BARREL_RELEASE_ID" --dry-run
barrel release delete "$BARREL_RELEASE_ID" --yes
```

Promote copies the registration to another channel; publish to that channel's native feed separately. Delete requires `--yes` and permanently removes the registration, artifact metadata and update history. Neither command changes hosted files or updater feeds. Use an owner session or a Service Token with `release:manage` access to that project.

## Handle command results

| Exit code | Meaning                           |
| --------- | --------------------------------- |
| `0`       | Success                           |
| `1`       | Unexpected error                  |
| `2`       | Configuration or validation error |
| `3`       | API or network error              |

Release creation makes at most three attempts for network failures or server errors. A valid server `Retry-After` is respected; waits over 30 seconds return an error so your job can reschedule. Client errors, including 429, are not automatically retried. Configuration and checksum failures return immediately.

## Installation and updates

The shell installer uses `sha256sum` or `shasum`; PowerShell uses `Get-FileHash`. Missing verification tools or mismatched hashes stop installation. No Node or Rust runtime is needed for standalone downloads. Linux archives require GNU/glibc; native Windows and Linux compatibility verification remains in progress.

The default directory is `~/.local/bin` on macOS/Linux or `%LOCALAPPDATA%\Barrel\bin` on Windows. Set `BARREL_INSTALL_DIR` to override it and follow the PATH instructions; installers do not edit shell profiles.

The npm package also works with pnpm, Yarn and Bun. For example, run without a global installation:

```sh
npx @barrel-kit/cli@0.1.0-beta.1 --help
pnpm dlx @barrel-kit/cli@0.1.0-beta.1 --help
yarn dlx @barrel-kit/cli@0.1.0-beta.1 --help
bunx @barrel-kit/cli@0.1.0-beta.1 --help
```

Interactive commands may show an update notice, checked at most once per day. CI, JSON output and commands without an interactive terminal skip that check. Set `BARREL_NO_UPDATE_CHECK=1` to disable it. Update through your original package manager or download a new binary from [GitHub Releases](https://github.com/barrelsystems/cli/releases); the CLI never replaces itself.

To build from source, clone the [CLI repository](https://github.com/barrelsystems/cli) and run `cargo install --path .`. The CLI is not published on crates.io.

For the complete configuration and command reference, see the [CLI README](https://github.com/barrelsystems/cli#readme).
