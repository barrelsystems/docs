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
cargo add tauri-plugin-barrel-kit@0.1.0-beta.1
```

</li>
<li>

### Initialize

Add Barrel to your application's builder. Keep your existing updater configuration in place.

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

The [Tauri example](https://github.com/barrelsystems/sdk-tauri/tree/v0.1.0-beta.1/examples) shows the full application wiring.

</li>
<li>

### Check the result

Launch your app and look for its installation in Fleet. Confirm your project, channel, and app version before registering the next release.

Read the [crate reference](https://docs.rs/tauri-plugin-barrel-kit/0.1.0-beta.1/tauri_plugin_barrel_kit/) for configuration and native APIs. Native Windows and Linux compatibility verification remains in progress.

</li>
</ol>
