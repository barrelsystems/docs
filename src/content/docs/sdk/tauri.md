---
title: "Connect a Tauri app"
description: "Initialize Barrel in your Tauri application and use its native update utility."
next:
  label: Register your first release
  link: /docs/release-intelligence/first-release/
---

Add Barrel to your native application builder. Your webview can keep using your own commands and channels.

## Before you start

- A Tauri 2 application with its updater configured.
- Your project's [Project Token](/docs/platform/credentials/).

:::note[No frontend package required]
Barrel's SDK is a Rust utility. Initialize it in your native application; forward snapshots to your webview only if your UI needs them.
:::

## Set up your app

<ol class="guide-steps">
<li>

### Install

```sh
cargo add tauri-plugin-barrel-kit --git https://github.com/barrelsystems/sdk-tauri --branch master
```

</li>
<li>

### Initialize

Add Barrel to your application's builder. Barrel registers the updater and storage plugins, so remove duplicate registrations and your previous update-check loop. Keep the endpoints and public verification key in your existing updater configuration.

```rust title="src-tauri/src/main.rs"
use tauri_plugin_barrel_kit::{BarrelKitExt, InitConfig, updates};

fn main() -> tauri::Result<()> {
    tauri::Builder::default()
        .barrel_kit(InitConfig {
            project_token: "your-project-token".into(),
            updates: updates::Config {
                auto_download: Some(false),
                ..Default::default()
            },
            ..Default::default()
        })
        .run(tauri::generate_context!())
}
```

</li>
<li>

### Connect your UI

Use `updates::subscribe(&app)` with your initialized `AppHandle` to receive the current snapshot and later changes. Keep the receiver alive while you need updates.

Your own Tauri commands can call `updates::download(&app).await` and `updates::apply(&app).await`. If you have a webview, forward snapshots through an app-owned channel and expose only the commands your UI needs.

The [Tauri example](https://github.com/barrelsystems/sdk-tauri/tree/master/examples) shows the full application wiring.

</li>
<li>

### Check the result

Launch your app and look for its installation in Fleet. Confirm your project, channel, and app version before registering the next release.

Read the [crate reference](https://docs.rs/tauri-plugin-barrel-kit/0.1.0-beta.1/tauri_plugin_barrel_kit/) for configuration and native APIs. Native Windows and Linux compatibility verification remains in progress.

</li>
</ol>

## Configure your existing updater

Omit `updates.update_feed_url` and `updates.artifact_public_key` to use your existing updater endpoints and public verification key. Overrides change the native updater configuration; they do not move your feed or artifacts to Barrel.

| Option in `updates::Config` | Default                        | Use it to                                              |
| --------------------------- | ------------------------------ | ------------------------------------------------------ |
| `channel`                   | `stable`                       | Report your release track's key, not its console ID.   |
| `update_feed_url`           | Existing updater configuration | Override your native feed URL.                         |
| `artifact_public_key`       | Existing updater configuration | Override the public key used to verify artifacts.      |
| `check_in_interval_ms`      | `1800000` (30 minutes)         | Adjust the nominal reporting and update-check cadence. |
| `auto_download`             | `true`                         | Set `Some(false)` for manual downloads.                |
| `attributes`                | Empty                          | Attach application-defined reporting labels.           |

The interval is clamped to 15 minutes–2 hours and staggered between installations. Launch and window focus can trigger earlier checks. Native checks wait for an appropriate updater state; state reporting continues during a download. The channel label does not choose a feed.

## Handle update actions

Subscriptions are watch receivers: read the current value before waiting for changes, then drop the receiver when it is no longer needed. Download and apply return `Result<(), updates::ActionError>`; handle the error in your app's action handler. A completed apply call means installer handoff, not proof of a successful relaunch.

[What Barrel reports and how to investigate it →](/docs/release-intelligence/#what-stays-with-you)
