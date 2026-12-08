---
title: "Build with Barrel"
description: "Desktop application infrastructure, starting with release control and visibility across your installations."
---

Already shipping a desktop app? Barrel helps you understand what happens after you publish an update and control who receives it next.

Start with **Release Intelligence**. Connect the SDK to your existing updater, register your releases, and follow each installation from availability through to an observed version change.

<figure class="release-path" aria-label="Build, release, installation">
  <ol>
    <li><span class="path-index">01</span><strong>Build</strong><span>Your packaged app</span></li>
    <li><span class="path-index">02</span><strong>Release</strong><span>Who can receive it</span></li>
    <li><span class="path-index">03</span><strong>Installation</strong><span>What is running</span></li>
  </ol>
  <figcaption>Desired state → observed state</figcaption>
</figure>

## Start where you are

<nav class="start-paths" aria-label="Get started">
  <a href="/docs/release-intelligence/quickstart/"><strong>Connect your app</strong><span>Add Barrel to your existing updater.</span></a>
  <a href="/docs/release-intelligence/first-release/"><strong>Ship a release</strong><span>Register a version from your terminal or CI.</span></a>
  <a href="/docs/release-intelligence/fleet/"><strong>Follow your installations</strong><span>See what happened after the update.</span></a>
  <a href="/docs/tools/mcp/"><strong>Work with your agent</strong><span>Connect MCP and install the Barrel skill.</span></a>
</nav>

## Release Intelligence

A release tells Barrel which version you are distributing. An installation tells you what one copy of your app is actually running. Rollout controls decide which installations may receive the update; SDK signals tell you what happened afterward.

[Explore Release Intelligence →](/docs/release-intelligence/)

## Your existing updater stays in place

Barrel works alongside your framework's updater. You continue to build, sign, and host your artifacts and configure your update feed. Registering an artifact in Barrel records its metadata; it does not upload or distribute that file.

Choose [Electron](/docs/sdk/electron/), [Tauri](/docs/sdk/tauri/), or [Swift](/docs/sdk/swift/) for framework-specific setup.

## Early access

The SDKs and CLI are currently published as `0.1.0-beta.1`. Use the explicit beta versions shown in these guides. SDK compatibility checks on native Windows and Linux remain in progress; availability of a package does not mean every native updater combination has been verified.
