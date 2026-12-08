---
title: "Choose your integration"
description: "Find the SDK and tools that fit the app you already have."
---

You do not need to change frameworks to use Barrel. Start with the SDK for your app, then choose how you want to register releases and operate them.

## Connect your app

| Your app                   | Start here                          | Updater                                         |
| -------------------------- | ----------------------------------- | ----------------------------------------------- |
| Electron 30 or later       | [Electron SDK](/docs/sdk/electron/) | electron-updater or Electron's built-in updater |
| Tauri 2                    | [Tauri SDK](/docs/sdk/tauri/)       | Tauri updater plugin                            |
| macOS 13 or later, Swift 6 | [Swift SDK](/docs/sdk/swift/)       | Sparkle                                         |

The SDK reports installations and applies Barrel's update eligibility decisions. Your native updater still downloads and installs the update.

## Register releases

Use the [CLI](/docs/tools/cli/) locally or in CI. It reads your artifact files, computes checksums, and registers one release containing your builds. If you already have a publishing pipeline, add registration after signing and hosting finish.

Use the [API](/docs/tools/api/) when you need to integrate registration directly with another system.

## Work from your editor

The [MCP server](/docs/tools/mcp/) lets your agent investigate releases and installations and use supported management tools. Connect it with your Barrel account and add the skill so the agent understands how to work with Barrel.
