---
title: "Build with Barrel"
description: "Desktop application infrastructure, starting with visibility across your releases and installations."
---

Keep the update pipeline you already use. Barrel helps you see which versions are running, where updates failed, and which installations need a closer look.

Start with **Release Intelligence**. Your framework still reads your manifest, downloads your artifacts and verifies them with your signing configuration. Barrel brings those update reports into one console; you do not need to move your files or feed to Barrel.

<figure class="release-path" aria-label="Your app reports update activity to the console">
  <ol>
    <li><span class="path-index">01</span><strong>Your app</strong><span>Your native updater</span></li>
    <li><span class="path-index">02</span><strong>Reports</strong><span>Versions and update activity</span></li>
    <li><span class="path-index">03</span><strong>Your console</strong><span>Evidence to investigate</span></li>
  </ol>
  <figcaption>Your distribution stays in place. Your update activity becomes visible.</figcaption>
</figure>

## Start where you are

<nav class="start-paths" aria-label="Get started">
  <a href="/docs/release-intelligence/quickstart/"><strong>Connect your app</strong><span>Add Barrel to your existing updater.</span></a>
  <a href="/docs/release-intelligence/first-release/"><strong>Register a release</strong><span>Register a version from your terminal or CI.</span></a>
  <a href="/docs/release-intelligence/fleet/"><strong>Follow your installations</strong><span>See what happened after the update.</span></a>
  <a href="/docs/tools/mcp/"><strong>Work with your agent</strong><span>Connect MCP and install the Barrel skill.</span></a>
</nav>

## Release Intelligence

A release tells Barrel which version you are distributing. An installation tells you what one copy of your app is actually running. SDK signals tell you what happened during each update; your native updater and feed decide which updates are available.

[Explore Release Intelligence →](/docs/release-intelligence/)

## Your existing updater stays in place

You continue to build, sign and host your artifacts and maintain your update feed. The SDK wraps your native updater to schedule checks and report its results. Registering a release adds metadata to the console; it does not upload the files, change the manifest or choose an update for a device.

[See what stays with you and what Barrel receives →](/docs/release-intelligence/#what-stays-with-you)

Choose [Electron](/docs/sdk/electron/), [Tauri](/docs/sdk/tauri/), or [Swift](/docs/sdk/swift/) for framework-specific setup.

## Early access

The current SDK guides describe the observation-only source integration; the published `0.1.0-beta.1` SDKs predate that change. Each guide identifies the source installation to use after the SDK changes merge. The CLI is available as `0.1.0-beta.1`. Native SDK compatibility verification on Windows and Linux remains in progress.
