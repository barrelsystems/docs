---
title: "Register releases through the API"
description: "Integrate release registration with a project-scoped Service Token."
---

Use the CLI if you have local artifact files: it calculates checksums and validates the registration for you. Use the HTTP API when your system already prepares the metadata.

## Authentication

The public API origin is `https://terminal.barrel.codes`. Send your Service Token in the `Authorization: Bearer <token>` header. Keep it on your server or CI runner. Project Tokens used by SDKs cannot authorize release registration.

## Create a release

Send `POST /projects/{projectId}/releases` with a JSON body:

```json
{
  "channelId": "your-channel-id",
  "version": "1.2.3",
  "releaseNotes": "Bug fixes and improvements",
  "rampPercentage": 25,
  "artifacts": [
    {
      "filename": "MyApp-arm64.zip",
      "platform": "electron",
      "architecture": "arm64",
      "format": "zip",
      "sizeBytes": 123456,
      "url": "https://cdn.example.com/MyApp-arm64.zip",
      "integrity": {
        "kind": "checksum",
        "algorithm": "sha256",
        "value": "replace-with-the-file-sha256"
      }
    }
  ]
}
```

Replace the illustrative IDs, file size, and checksum with the actual values. Artifact integrity describes the evidence you submit; registration does not independently verify your hosting infrastructure.

## Handle retries deliberately

Keep an idempotency key stable for a retry of the same registration. Do not reuse it for a changed payload. The CLI exposes this as `--idempotency-key` and is the recommended starting point for retryable CI publishing.

A 429 response means the request was rate limited. Respect `Retry-After` instead of retrying in a tight loop. Do not treat a validation failure as a transient network error.

## Manage rollouts

Project-scoped Service Tokens can perform supported Ramp, Hold, and Lift operations within their project. Use the [CLI commands](/docs/release-intelligence/rollout-controls/) for a complete supported workflow.
