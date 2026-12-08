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
npm install @barrel-kit/electron@0.1.0-beta.1
```

</li>
<li>

### Initialize

Call `init` in your main process before creating windows. Replace the token with your project's Project Token.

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

Handle `Updates.ActionError` so your UI can explain a rejected or failed update action.

</li>
</ol>

## Connect your UI

The SDK runs in the main process. If you use a renderer, expose only the operations it needs through your app-owned preload and IPC handlers. Do not expose arbitrary main-process calls.

The [Builder and Forge examples](https://github.com/barrelsystems/sdk-electron/tree/v0.1.0-beta.1/examples) show that transport explicitly.

## Configure reporting

The default channel is `stable`. Keep it aligned with the channel you view in Barrel. Reports run periodically, so **Last seen** is not a live connection indicator.

:::note[Choose the updater for your controls]
Automatic download defaults to enabled. The built-in updater cannot separate checking from downloading or expose download progress; choose electron-updater when you need those controls.
:::

## Check your connection

Launch the app and open **Fleet** in the console. You should see its current version in the project and channel you configured.

[View the generated Electron API reference →](/docs/reference/electron/)
