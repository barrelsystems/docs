---
title: "Control a rollout"
description: "Set a ramp, apply a Hold, and Lift it when you are ready to continue."
---

A ramp controls how many installations may be selected for an update. A Hold pauses permission for affected update actions. Neither is a replacement for your updater feed or artifact hosting.

## Set a ramp

Choose a whole percentage from 0 to 100. You can set it during registration with `--ramp` or adjust an existing release in the console or CLI.

```sh
barrel release ramp "$RELEASE_ID" --percentage 50
```

Selection is evaluated as installations interact with Barrel. Changing the percentage does not mean every installation has already checked in, found the update, or installed it.

## Apply a Hold

If you need time to investigate, Hold the release. You can add a reason for other developers; it is optional.

```sh
barrel release hold "$RELEASE_ID" --reason "Investigating update failures"
```

A Hold does not uninstall a version or roll back an installation. It cannot undo a native updater action that has already completed its handoff.

## Lift a Hold

Lift removes the Hold. The ramp still applies.

```sh
barrel release lift "$RELEASE_ID"
```

## Selection and availability

An installation may be selected without reporting availability. Check the installation history to see whether its updater found the release, started a download, or reported an error. Do not treat the selected population as a count of completed updates.

## Offline behavior

An offline app may continue using an earlier rollout decision. Barrel cannot instantly enforce a new Hold on a device it cannot reach. A reporting outage does not, by itself, stop the app from running.

Control changes retain actor attribution and appear in release activity. Use a named, project-scoped Service Token for CI actions.
