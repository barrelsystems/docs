---
title: "Connect your first app"
description: "Choose your SDK, launch your app, and see its first installation in Barrel."
---

## Before you start

- Sign in to the [console](https://console.barrel.codes) and select your project and channel.
- Open SDK setup and copy the project's **[Project Token](/docs/platform/credentials/)**. Use this in your app, never a Service Token.
- Keep your existing updater feed, artifact hosting, and signing configuration. The SDK will coordinate the native update flow; use the framework guide to replace an existing check loop.

## Choose your SDK

Follow the guide for your application. It takes you through installation, startup, and update actions.

<nav class="sdk-choices" aria-label="SDK setup guides">
  <a href="/docs/sdk/electron/"><span class="sdk-choice-kind">Desktop · JavaScript</span><strong>Electron <span aria-hidden="true">↗</span></strong><span>Connect your main process.</span></a>
  <a href="/docs/sdk/tauri/"><span class="sdk-choice-kind">Desktop · Rust</span><strong>Tauri <span aria-hidden="true">↗</span></strong><span>Add Barrel to your builder.</span></a>
  <a href="/docs/sdk/swift/"><span class="sdk-choice-kind">macOS · Swift</span><strong>Swift <span aria-hidden="true">↗</span></strong><span>Connect your Sparkle app.</span></a>
</nav>

## Verify your connection

Launch the app, then open **Fleet** in the console. Check that:

- Your installation appears in the project and channel you configured.
- **Current version** matches the app you just launched.
- **Last seen** reflects a recent check-in.

You can connect an installation before registering a release. Once this check works, [register your next build](/docs/release-intelligence/first-release/) after uploading it through your existing pipeline. Then use the release's Overview for its current picture, Insights for failures and progress, and Fleet for an individual device's history.

**Nothing showing yet?** [Check the connection](/docs/release-intelligence/troubleshooting/#my-installation-has-not-appeared) before changing your SDK configuration.
