---
title: "Account and security"
description: "Manage your profile, sessions, and account deletion from settings."
---

Sign in with your invited email address using a magic link. Password sign-in and external social sign-in are not part of this early-access flow.

## Review your sessions

Open **Settings → Sessions** to review browser sessions and personal tokens issued by `barrel login`. Revoke a browser session to sign that browser out. Delete a personal token to remove it and immediately stop CLI access through it, including when cleaning up an already-revoked token.

Browser-session management may ask you to sign in again. Use **Email me a sign-in link**, then open the link in the same browser to return to your sessions.

For automation, use a project-scoped Service Token instead of copying a browser or personal CLI session into CI.

## Keep credentials private

Project Tokens identify SDK reporting and are safe to embed in an app. Service Tokens and session credentials authorize actions and must remain private. See [Credentials](/docs/platform/credentials/) for rotation and deletion behavior.

## Delete your account

Account deletion requires a fresh sign-in and has a 48-hour cancellation window. Resolve workspace ownership requirements shown in settings before scheduling deletion. Review the deadline and consequences in the confirmation and security email.

Project deletion has its own 30-day recovery window. Do not assume an account-deletion deadline extends that window or preserves access to owned resources.

## Get help

If you cannot access your account, [contact Barrel](mailto:hello@barrel.codes) using your account email. Do not send magic links, tokens, or private keys.
