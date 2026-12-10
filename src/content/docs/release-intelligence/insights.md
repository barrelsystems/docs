---
title: "Understand update progress"
description: "Follow a release from reported availability to a confirmed version change, and investigate the gaps."
---

Use **Overview** for the release's current picture. Open **Insights** when you need to understand where installations progressed and what prevented others from moving forward.

## Read the journey

The journey follows reported availability, download, application and a later report of the target version. Registration alone is not update activity. Some native updaters do not report every stage; a missing signal is not proof that the update failed.

:::note[A gap is not a failure count]
Installations can still be progressing, have a recorded failure, or have insufficient evidence to explain what happened next. Read the explanation for the gap before choosing an action.
:::

## Choose what to investigate

| Signal              | Your next check                                                                    |
| ------------------- | ---------------------------------------------------------------------------------- |
| Recorded failures   | Follow the affected installations and inspect their errors and attempts.           |
| Stuck activity      | Check the latest recorded stage and when it last progressed.                       |
| Missing evidence    | Check installation history and last seen before assigning a cause.                 |
| A retry in progress | Follow the new attempt; an earlier failure does not describe its current activity. |

The investigation links take you to the relevant installations. Open an installation when you need the sequence of events for one device.

## Compare the right population

Read each chart's period and population. Daily version mix describes installations that reported that day; it is not a census of every device currently running your app.

A quiet period can reflect missing reports. Use [Fleet](/docs/release-intelligence/fleet/) to inspect the device's reporting activity and history.

## Act on the evidence

Use the installation links to inspect failed or stalled attempts. Any distribution changes belong in your native updater feed.
