---
title: "Connect your AI agent"
description: "Give your agent access to Barrel tools and install the skill that explains how to use them."
---

Connect your editor to Barrel, then add the skill so your agent understands how to investigate releases and installations.

:::note[Tools and skills work together]
MCP provides the tools. The Barrel skill explains how to use them. Set up both before starting an investigation.
:::

## 1. Connect your client

The remote Streamable HTTP server is:

```text
https://mcp.barrel.codes/mcp
```

### Codex

Run:

```sh
codex mcp add barrel --url https://mcp.barrel.codes/mcp
```

### Claude Code

Run this from your project:

```sh
claude mcp add --transport http --scope project barrel https://mcp.barrel.codes/mcp
```

### Cursor and other clients

Other remote HTTP MCP clients can connect using the same URL. Use the client's MCP configuration to add a server named `barrel`.

## 2. Sign in

Start the connection in your client and complete Barrel sign-in and consent in the browser. Use your own account; do not paste a Service Token into an OAuth sign-in flow.

The connection acts with your account access. Supported management tools can change project or release state, so review requests that affect installations before confirming them.

## 3. Install the Barrel skill

Open the [Barrel skill](https://mcp.barrel.codes/skill) and save it as `SKILL.md` in your client's project skill directory:

| Client                    | Project directory        |
| ------------------------- | ------------------------ |
| Codex                     | `.agents/skills/barrel/` |
| Claude Code               | `.claude/skills/barrel/` |
| Cursor-compatible clients | `.cursor/skills/barrel/` |

Use your client's current skill settings if its directory differs. Open a new agent session after saving the skill so it can be discovered.

Your agent can now use Barrel tools with your account access. Review and confirm requests that change a rollout or delete resources.
