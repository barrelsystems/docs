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

## Set up your app

<ol class="guide-steps">
<li>

### Install

Add the package to your Swift package dependencies, then add the `BarrelKit` product to your app target.

```swift title="Package.swift"
.package(
  url: "https://github.com/barrelsystems/sdk-swift",
  exact: "0.1.0-beta.1"
)
```

</li>
<li>

### Initialize

Initialize from your app's native startup flow using the Project Token from the console.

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

### Verify the installation

Launch the app and check Fleet for its current version. An installer handoff alone is not a successful relaunch; a later report of the target version confirms the change.

See the [Swift application example](https://github.com/barrelsystems/sdk-swift/tree/v0.1.0-beta.1/Examples/SwiftApp) for initialization, subscriptions, and UI actions in context.

</li>
</ol>
