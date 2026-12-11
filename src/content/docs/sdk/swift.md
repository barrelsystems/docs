---
title: "Connect a Swift app"
description: "Add Barrel to a macOS application using Sparkle."
next:
  label: Register your first release
  link: /docs/release-intelligence/first-release/
---

Initialize Barrel during startup, subscribe to updates, and let your app decide when to download and restart.

## Before you start

- macOS 13 or later and Swift 6.
- A Sparkle feed and verification key configured in your app's `Info.plist`.
- Your project's [Project Token](/docs/platform/credentials/).

Keep your appcast and artifact hosting. Barrel uses your existing Sparkle configuration, with update actions exposed through its native utility.

## Set up your app

<ol class="guide-steps">
<li>

### Install

In Xcode, choose **File → Add Package Dependencies** and paste the repository URL:

```text
https://github.com/barrelsystems/sdk-swift
```

Select the most recent release tag with an exact version requirement, then add the `BarrelKit` product to your app target.

</li>
<li>

### Initialize

Initialize on the main actor during startup using the Project Token from the console. Barrel creates its own Sparkle updater and user driver; replace your existing Sparkle controller rather than starting both.

```swift title="Application startup"
import BarrelKit

try BarrelKit.shared.initialize(
  InitConfig(
    projectToken: "your-project-token",
    updates: Updates.Config(autoDownload: false)
  )
)

let subscription = BarrelKit.shared.updates.subscribe { status in
  // Update your application UI from the complete snapshot.
}
```

</li>
<li>

### Download and apply

When an update is available, request its download. Once verified, let the user choose when to apply it:

```swift title="Your update action"
try await BarrelKit.shared.updates.download()
// Later, from your app's update action:
try await BarrelKit.shared.updates.apply()
```

Keep the subscription alive while it is needed and remove it with `subscription.remove()` afterward. The native utility owns the update lifecycle; SwiftUI does not need an IPC bridge.

</li>
<li>

### Forward app termination

Forward your application delegate's termination decision so Sparkle can finish applying a downloaded update:

```swift
func applicationShouldTerminate(_ sender: NSApplication) -> NSApplication.TerminateReply {
  BarrelKit.shared.updates.applicationShouldTerminate() ? .terminateNow : .terminateLater
}
```

</li>
<li>

### Verify the installation

Launch the app and check Fleet for its current version. An installer handoff alone is not a successful relaunch; a later report of the target version confirms the change.

See the [Swift application example](https://github.com/barrelsystems/sdk-swift/tree/master/Examples/SwiftApp) for initialization, subscriptions, and UI actions in context.

</li>
</ol>

## Configure your existing updater

Keep `SUFeedURL` and Sparkle's verification key in `Info.plist`. Omit `updateFeedURL` to use that appcast; private signing keys never belong in the app or Barrel configuration.

| Option in `Updates.Config` | Default                     | Use it to                                              |
| -------------------------- | --------------------------- | ------------------------------------------------------ |
| `channel`                  | `"stable"`                  | Report your release track's key, not its console ID.   |
| `updateFeedURL`            | `SUFeedURL`                 | Override the native appcast URL.                       |
| `checkInInterval`          | `1800` seconds (30 minutes) | Adjust the nominal reporting and update-check cadence. |
| `autoDownload`             | `true`                      | Set `false` to wait for a manual download.             |
| `attributes`               | Empty                       | Attach application-defined reporting labels.           |

The interval is clamped to 15 minutes–2 hours and staggered between installations. Launch, resume and foreground activity can trigger earlier checks. Native checks wait for an appropriate updater state; reportable state changes also trigger reporting. The channel label does not choose an appcast.

Call update actions on the main actor and handle `Updates.ActionError` in your app's action handler. A completed apply call means installer handoff, not proof of a successful relaunch.

[What Barrel reports and how to investigate it →](/docs/release-intelligence/#what-stays-with-you)
