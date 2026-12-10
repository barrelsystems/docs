---
title: "Register your first release"
description: "Register a version and its hosted artifacts from your terminal or CI."
---

Already building and uploading your app in CI? Keep those steps. Run Barrel registration after your artifacts are built, signed, and available at their download URLs.

## Before you start

You need the [CLI](/docs/tools/cli/), a project and channel ID from the console, and a local copy of each hosted artifact. Sign in with `barrel login` for local use. In CI, supply a [Service Token](/docs/platform/credentials/) through `BARREL_SERVICE_TOKEN`.

<figure class="release-path" aria-label="Prepare and register your release">
  <ol>
    <li><span class="path-index">01</span><strong>Build & sign</strong><span>Your existing pipeline</span></li>
    <li><span class="path-index">02</span><strong>Host</strong><span>Artifacts and updater feed</span></li>
    <li><span class="path-index">03</span><strong>Register</strong><span>Version and artifact metadata</span></li>
  </ol>
  <figcaption>Your files stay on your hosting service.</figcaption>
</figure>

## Register one artifact

This example registers a macOS Sparkle artifact. Replace the IDs, file, and URL with your own values.

```sh
barrel release publish \
  --artifact ./dist/MyApp-1.2.3.dmg \
  --platform sparkle --arch arm64 --format dmg \
  --version 1.2.3 \
  --project-id "$BARREL_PROJECT_ID" \
  --channel "$BARREL_CHANNEL_ID" \
  --url https://cdn.example.com/MyApp-1.2.3.dmg \
  --release-notes "Bug fixes and improvements"
```

The CLI computes file size and checksum from your local file. It sends metadata to Barrel; your hosting service continues to serve the artifact and updater feed.

## Register multiple builds together

Create an artifact array in `dist/artifacts.json`:

```json title="dist/artifacts.json"
[
  {
    "path": "./MyApp-arm64.zip",
    "url": "https://cdn.example.com/MyApp-arm64.zip",
    "platform": "electron",
    "architecture": "arm64",
    "format": "zip"
  },
  {
    "path": "./MyApp-x64.zip",
    "url": "https://cdn.example.com/MyApp-x64.zip",
    "platform": "electron",
    "architecture": "x64",
    "format": "zip"
  }
]
```

Paths are relative to this JSON file. With `--artifacts -`, paths are relative to the CLI working directory; use absolute paths when a plugin supplies the array. Register both artifacts in one release:

```sh
barrel release publish --version 1.2.3 \
  --artifacts ./dist/artifacts.json \
  --project-id "$BARREL_PROJECT_ID" --channel "$BARREL_CHANNEL_ID" \
  --release-notes-file ./release-notes.md
```

:::note[One release, several builds]
Use one artifact per platform/architecture pair. If any artifact fails validation, the CLI does not register the release.
:::

## Run it in CI

Inject `BARREL_SERVICE_TOKEN` from your CI secret store. Keep credentials out of artifact manifests and committed configuration. Add `--output json` for machine-readable output and `--idempotency-key "$RELEASE_REGISTRATION_KEY"` for retryable registration.

:::caution[Retry the same request safely]
Reuse the same idempotency key for the same payload within 24 hours. A changed payload needs a new key.
:::

## Check before submitting

Add `--dry-run` to inspect the prepared payload without registering a release. Then open the release in the console to inspect its metadata and installation evidence.

## Promote to another channel

Open the release and choose **Promote to another channel**. Pick the destination channel to register the same version, notes, and artifact references there. The original registration stays unchanged. Publish to your native updater feed separately; promotion in Barrel does not change that feed or move hosted files.

Use the separate **Copy link** icon to share the release with someone who has project access.

## Remove a registered release

Open the release, choose the **…** menu → **Delete…**, and review the confirmation. Deletion permanently removes the registration, artifact metadata, and its update history. Installations stay in Fleet, and raw reports follow their normal retention. Your native update feed and hosted files are unchanged; remove an update from your own distribution separately if needed. There is no undo.

## Keep native signatures intact

By default, registration includes a SHA-512 checksum calculated from the local artifact. If your build already produces a Tauri or Sparkle signature, pass it with `--signature` and `--signature-source tauri` or `--signature-source sparkle`. The artifact array accepts `signature` and `signature_source` together on each entry.

These values describe the hosted artifact. They do not replace the signature or public verification key required by your native updater. Register the final uploaded bytes; do not repackage or sign them again afterward.
