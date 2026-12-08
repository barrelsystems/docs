---
title: "Release Intelligence"
description: "Control your rollout and follow what happens across your desktop installations."
---

Publishing an update is only the start. Some installations receive it quickly; others are offline, outside your ramp, or encounter a problem along the way. Release Intelligence gives you the controls and evidence to tell those situations apart.

## How it fits together

1. **Connect your app.** The SDK reports its version and update signals.
2. **Register a release.** Supply your version, channel, and hosted artifact metadata.
3. **Choose a ramp.** Set the percentage of installations that may be selected.
4. **Follow the result.** Inspect the release, its installations, and the recorded update history.

If you need to pause a rollout, apply a Hold. Lift it when you are ready to let eligible updates proceed again.

<figure class="evidence-path" aria-label="Selection and availability are different evidence">
  <div><span class="evidence-label">Barrel selects</span><strong>Selected</strong><p>Your rollout permits the installation to receive an update.</p></div>
  <span class="evidence-connector" aria-hidden="true">→</span>
  <div><span class="evidence-label">Your updater reports</span><strong>Available</strong><p>The updater has found a matching update for this installation.</p></div>
  <figcaption>Selection gives permission. SDK reporting supplies the evidence.</figcaption>
</figure>

## Understand the evidence

Selection means Barrel has selected an installation for an update. Availability means the SDK has reported that the updater found it. These are different signals: being selected does not prove an installation reached your update feed or found a matching artifact.

Likewise, handing an update to the installer does not prove a successful relaunch. A later report of the target version provides that confirmation.

## Choose a view

- **Overview** gives you the release's current picture and recent control activity.
- **Installations** shows installations associated with that release.
- **Insights** helps explain how updates progress and where investigation is needed.
- **Details** contains release notes and the registered artifact metadata.
- **Fleet** helps you find installations that need attention across the selected channel.

[Connect your first app →](/docs/release-intelligence/quickstart/)
