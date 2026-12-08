---
title: "Troubleshoot an update"
description: "Start with what you can observe, then check the part of the update path responsible for it."
---

## My installation has not appeared

Check that SDK initialization runs in the native/main process. Confirm the Project Token, project, and channel, and make sure the app can reach Barrel. Initialization errors point to configuration problems and should be handled before you investigate reporting.

## The installation is selected, but no update is available

Selection means Barrel permits the installation to receive the update. Your updater still needs a reachable feed and a matching artifact. Check its feed configuration, version, platform, architecture, signing requirements, and native updater errors.

## The download completed, but the version did not change

A downloaded artifact has not necessarily been applied. The updater may be waiting for the app to quit or restart. Inspect the attempt history and use your updater's normal application flow. Barrel confirms the version change when the app reports the target version afterward.

## A previous failure is still in the history

History preserves what happened. A new attempt can be in progress even when a previous attempt failed. Read the current activity alongside the recorded outcome; an old failure does not mean the retry is failing too.

## A device stopped reporting

Check last seen and the reporting interval. The app may be closed or offline. Missing evidence alone does not establish the cause, so avoid treating it as a confirmed updater failure.

## My CLI request was rate limited

Respect the server's `Retry-After` response. Avoid parallel registration loops. Keep your idempotency key stable when retrying the same registration payload within its supported window.

## I still need help

Include your SDK version, framework, updater adapter, affected app version, and the relevant installation or release link when you [contact Barrel](mailto:hello@barrel.codes). Do not send Service Tokens, session credentials, private signing keys, or other secrets.
