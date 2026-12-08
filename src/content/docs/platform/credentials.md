---
title: "Choose the right credential"
description: "Use Project Tokens in your app and Service Tokens in automation."
---

Barrel separates the value shipped in an application from the secret that authorizes management actions. Choose the credential for where the code runs.

| Credential    | Use it for                               | Where it belongs             |
| ------------- | ---------------------------------------- | ---------------------------- |
| Project Token | SDK reporting and project identification | Your distributed application |
| Service Token | Authorized automation within one project | A server or CI secret store  |
| Session       | Your interactive account access          | Browser or signed-in CLI     |

## Project Tokens

A Project Token is safe to embed in your app. Keep at least one active token without a scheduled stop for the project. When rotating, create a replacement before retiring or deleting the old token.

Retirement can stop a token now or after a chosen grace period. A grace period gives existing installations time to move to a build using the replacement. Deletion is immediate; review the effect on existing installations first.

## Service Tokens

Create a named Service Token for an automation, such as your release pipeline. Store it securely and expose it to the CLI through `BARREL_SERVICE_TOKEN`. Never commit it, add it to an artifact manifest, or ship it in an app.

:::caution[Deleting a Service Token stops its access immediately]
Delete a Service Token when it is no longer needed or may have been exposed. Update any automation that used it before running that pipeline again.
:::

## Sessions

Use `barrel login` for interactive CLI access. Review and revoke sessions from account settings when you no longer recognize or need them. Revoking browser sessions invalidates their authorized API access; signing out only on one device is not a substitute for reviewing other sessions.
