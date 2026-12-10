---
title: "Projects and channels"
description: "Keep your applications and release tracks organized."
---

A project groups an application's releases, tokens, and installations. Channels separate release tracks within that project, such as `stable` and `preview`.

## Choose the right scope

Select your project in the console's top-left selector, then choose **All channels** or a specific channel. Releases and Fleet share that selection. **All channels** includes installations whose managed channel was deleted; selecting a channel filters the view to that channel. In All channels, a small badge beside each release version or installation ID identifies its channel. Selecting one channel hides these badges. Check this scope first if data appears to be missing.

**All channels** is a console view, not an SDK channel. Configure the SDK with a specific channel key. The CLI uses the channel ID when registering a release; those values serve different interfaces and should not be substituted for each other.

## Find a release or installation

Press **⌘K** on macOS or **Ctrl+K** on Windows and Linux. Search releases by version, installations by ID, or documentation by title. Project results include every channel in the selected project; each result shows its channel for context.

## Manage channels

Use **Settings → Channels** to create, rename, or delete a channel. Keep at least one channel in each project.

:::caution[Channel deletion is permanent]
Deleting a channel removes its registered releases, artifact metadata, and update history. Installations remain in your fleet, with the managed channel unlinked; their reported channel name is preserved. Raw reports follow their normal retention. Your native updater feed and hosted files are unchanged. Review the affected releases in the confirmation before deleting.
:::

## Delete a project

Project deletion is a deliberate action in settings with a name confirmation and a 30-day recovery window. Review the consequences in the confirmation before proceeding. Restore within the recovery window if you need to cancel deletion.

Deleting a project is different from retiring a Project Token. Token rotation changes reporting access; project deletion applies to the project and its associated data.
