---
title: "Investigate installations"
description: "Find an installation that needs attention, then follow its update history."
---

Start in **Fleet** when you want to know which installations need a closer look. Your selected project and channel define the population. Choose **All channels** in the shared header selector to see the whole project, including installations whose managed channel has been deleted.

## Find the installation

Scan **Status**, **Current version**, and **Last seen**, then use the filters to narrow the list. Platform, architecture, and country help you investigate patterns across similar devices; country appears only where it was recorded.

| What you want to know             | Where to start                      |
| --------------------------------- | ----------------------------------- |
| Which devices need attention now? | Fleet's installation list           |
| What happened to one device?      | Open its installation row           |
| What happened for one release?    | The release's **Installations** tab |

## Follow its history

Open an installation to see its current version, reported channel, reporting activity, properties, and release history. The reported channel comes from the SDK and remains visible even if its managed channel has been deleted. Expand a release journey to inspect its attempts and recorded stages.

A retry may be running even when an earlier attempt failed. Check the current status, then expand the history for the earlier error.

:::note[What confirms an update?]
The current version comes from the app. A download or installer handoff alone does not confirm that the app relaunched successfully.
:::

## Interpret a quiet device

**Last seen** is the most recent check-in Barrel received. A device may be offline, closed, or no longer used; a missing report does not identify the cause.

The activity chart shows recorded check-ins within the selected period. An empty interval means no check-ins were recorded, not that the app was never opened.

## Share your investigation

Copy the installation link when discussing a problem with another developer. Anyone opening it still needs project access. If the evidence points to a release problem, inspect its update history and your native updater feed.

## Delete a stale installation

Open the installation and choose **Delete installation…**. Review the permanent-deletion confirmation before continuing. This removes the installation and its recorded reporting activity, update journeys, attempts, and errors. Release Insights totals may change.

Deleting a record does not disconnect the SDK. A later report can create the installation again.
