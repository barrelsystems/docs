---
title: "Projects and channels"
description: "Keep your applications and release tracks organized."
---

A project groups an application's releases, tokens, and installations. Channels separate release tracks within that project, such as `stable` and `preview`.

## Choose the right scope

Select your project and channel in the console's top-left selector. Releases and Fleet use that selection, so check it first if data appears to be missing.

Configure the SDK with the matching channel name. The CLI uses the channel ID when registering a release; those values serve different interfaces and should not be substituted for each other.

## Manage channels

Use project settings to manage channels. A channel with release or installation history is archived rather than erased, preserving the history you need for investigations. The final channel cannot be deleted.

## Delete a project

Project deletion is a deliberate action in settings with a name confirmation and a 30-day recovery window. Review the consequences in the confirmation before proceeding. Restore within the recovery window if you need to cancel deletion.

Deleting a project is different from retiring a Project Token. Token rotation changes reporting access; project deletion applies to the project and its associated data.
