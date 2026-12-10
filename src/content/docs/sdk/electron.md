---
title: "Connect an Electron app"
description: "Add release reporting and update controls to your Electron main process."
next:
  label: Register your first release
  link: /docs/release-intelligence/first-release/
---

Connect Barrel in your main process, then launch your app to see its first installation in Fleet.

## Before you start

- Electron 30 or later.
- Your project's [Project Token](/docs/platform/credentials/).
- An existing updater feed and signing configuration.

Use electron-updater for macOS, Windows, and Linux, or Electron's built-in updater for macOS and Windows.

## Set up your app

<ol class="guide-steps">
<li>

### Install

```sh
npm install github:barrelsystems/sdk-electron#master
```

</li>
<li>

### Initialize

Call `init` in your main process before creating windows. Replace your existing update-check loop with the SDK flow; keep your feed and signing configuration. Do not run a second updater loop or Squirrel startup handler.

```ts title="Main process"
import { init, Updates } from "@barrel-kit/electron";

init({
  projectToken: "your-project-token",
  updates: { autoDownload: false },
});

const subscription = Updates.subscribe((status) => {
  // Render the complete status snapshot in your application.
  console.log(status.state);
});
```

Keep the subscription while your UI needs updates. Call `subscription.remove()` when it no longer does.

</li>
<li>

### Download and apply

With manual downloads enabled, call `Updates.download()` when the snapshot reports an available update. After download verification, call `Updates.apply()` from your application's update action.

```ts
await Updates.download();
// Later, when the user chooses to restart:
await Updates.apply();
```

Handle `Updates.ActionError` so your UI can explain a rejected or failed update action. Download resolves after verification; apply resolves at installer handoff if the process is still running. Neither proves a successful relaunch.

</li>
</ol>

## Connect your UI

The SDK runs in the main process. If you use a renderer, expose only the operations it needs through your app-owned preload and IPC handlers. Do not expose arbitrary main-process calls.

The [Builder and Forge examples](https://github.com/barrelsystems/sdk-electron/tree/master/examples) show that transport explicitly.

## Configure reporting

Keep the packaging tool's existing feed configuration, or supply `updates.updateFeedURL` to override it. `updates.channel` is a reported label, not a feed selector. Use your channel's key (for example, `stable`), not its console ID.

| Option in `updates` | Default                        | Use it to                                              |
| ------------------- | ------------------------------ | ------------------------------------------------------ |
| `channel`           | `"stable"`                     | Match your application's release track.                |
| `updateFeedURL`     | Existing updater configuration | Point the native updater at your feed.                 |
| `checkInIntervalMs` | `1800000` (30 minutes)         | Adjust the nominal reporting and update-check cadence. |
| `autoDownload`      | `true`                         | Set `false` to wait for `Updates.download()`.          |
| `attributes`        | `{}`                           | Attach application-defined reporting labels.           |

The interval is clamped to 15 minutes–2 hours and staggered between installations. Launch, resume and window focus can trigger earlier checks. Native checks wait for an appropriate updater state; reportable state changes also trigger reporting. **Last seen** is not a live connection indicator.

:::note[Choose the updater for your controls]
Automatic download defaults to enabled. The built-in updater cannot separate checking from downloading or expose download progress; choose electron-updater when you need those controls.
:::

## Check your connection

Launch the app and open **Fleet** in the console. You should see its current version in the project and channel you configured.

[Troubleshoot reporting and native updates →](/docs/release-intelligence/troubleshooting/)

See the [generated Electron API reference](/docs/reference/electron/) for the full type signatures.
