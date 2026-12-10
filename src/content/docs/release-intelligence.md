---
title: "Release Intelligence"
description: "Follow updates across your desktop installations."
---

Publishing an update is only the start. Some installations receive it quickly; others are offline or encounter a problem along the way. Release Intelligence gives you the evidence to tell those situations apart.

## How it fits together

1. **Connect your app.** The SDK reports its version and update signals.
2. **Register a release.** Supply your version, channel, and hosted artifact metadata.
3. **Follow the result.** Inspect the release, its installations, and the recorded update history.

Your native updater reads your feed, finds compatible updates, verifies downloads and installs them. The SDK coordinates that flow in your app and reports what happened. Barrel's backend does not change the feed or choose the version a device receives.

## What stays with you

| You keep                                                | Barrel receives                                                                        |
| ------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Your manifests, artifact hosting and release pipeline   | Registered versions, release notes and artifact metadata                               |
| Your private signing keys and native verification setup | Reported app versions, platform, architecture and updater errors                       |
| Your app's update interface                             | A generated installation ID, reporting times, channel and any attributes you configure |

No artifact upload or hosting migration is required. Reporting failures do not prevent native updates. You still add an SDK to your application and send update data to Barrel; review the [integration settings](/docs/getting-started/choose-your-integration/) and keep secrets out of custom attributes. If you remove the SDK later, restore your native update-check and UI wiring; your feeds and hosted artifacts remain yours.

<figure class="evidence-path" aria-label="Availability and confirmed update evidence">
  <div><span class="evidence-label">Your updater reports</span><strong>Available</strong><p>The updater found an update for this installation.</p></div>
  <span class="evidence-connector" aria-hidden="true">→</span>
  <div><span class="evidence-label">The app reports after relaunch</span><strong>Updated</strong><p>The installation is running the destination version.</p></div>
  <figcaption>A download or installer handoff alone does not confirm an update.</figcaption>
</figure>

## Understand the evidence

An available update means the SDK reported that the native updater found it. Registering a release in Barrel does not make it available to installations.

Handing an update to the installer does not prove a successful relaunch. A later report of the target version provides that confirmation.

## Choose a view

- **Overview** gives you the release's current picture and registration activity.
- **Installations** shows installations associated with that release.
- **Insights** helps explain how updates progress and where investigation is needed.
- **Details** contains release notes and the registered artifact metadata.
- **Fleet** helps you find installations that need attention in one channel or across the project.

For example, open a release's **Insights** to find download failures, follow the affected installations, then inspect one device's history for the reported error. Fix the feed, artifact or app in your own pipeline and use later reports to check the result.

[Connect your first app →](/docs/release-intelligence/quickstart/)

## Reporting and privacy

The SDK sends installation and update information, including a locally generated installation ID, app and SDK versions, platform, architecture, OS version, reporting times and classified updater errors. Your configured attributes are included too, up to 20 keys and 256 UTF-8 bytes per value. Do not put personal information or secrets in them. Country may be derived when a report reaches Barrel.

Reports are best effort. Buffered observations help retain update activity across connectivity gaps, but storage is bounded and history may be incomplete. Your native updater still needs access to its own feed and artifacts. A Barrel reporting outage does not authorize or block an update.
