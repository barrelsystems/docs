import * as Effect from "effect/Effect";
import type * as Sentry from "@sentry/browser";
import { createDiagnosticFilter } from "./policy";
import { BrowserOperationError } from "../errors";

let client: typeof Sentry | undefined;
let starting = false;
let failed = false;
const pending: unknown[] = [];
const enabled = import.meta.env.PROD && Boolean(import.meta.env["PUBLIC_SENTRY_DSN"]);

export function reportBrowserError(error: unknown) {
  console.error(error);

  if (!enabled || failed) return;

  if (!client) {
    if (pending.length === 50) pending.shift();

    pending.push(error);

    return;
  }

  try {
    client.captureException(error);
  } catch (cause) {
    failed = true;
    console.error(new BrowserOperationError({ operation: "diagnostics delivery", cause }));
  }
}

export function initializeDiagnostics() {
  if (!enabled || starting) return Effect.void;

  starting = true;

  const startupError = (event: ErrorEvent) => reportBrowserError(event.error ?? event.message);
  const startupRejection = (event: PromiseRejectionEvent) => reportBrowserError(event.reason);

  window.addEventListener("error", startupError);
  window.addEventListener("unhandledrejection", startupRejection);

  return Effect.tryPromise({
    try: async () => {
      const sentry = await import("@sentry/browser");

      sentry.init({
        dsn: import.meta.env["PUBLIC_SENTRY_DSN"],
        environment: "production",
        release: import.meta.env["PUBLIC_SENTRY_RELEASE"] ?? undefined,
        tracesSampleRate: 0.1,
        initialScope: { tags: { service: "docs.browser" } },
        dataCollection: {
          userInfo: false,
          cookies: false,
          httpHeaders: false,
          httpBodies: [],
          urlQueryParams: false,
          databaseQueryData: false,
          queues: false,
          stackFrameVariables: false,
          graphQL: { document: false, variables: false },
          genAI: { inputs: false, outputs: false },
        },
        beforeBreadcrumb: () => null,
        beforeSendLog: () => null,
        beforeSend: createDiagnosticFilter(),
      });

      // The SDK owns global failures after initialization; startup listeners must not duplicate them.
      client = sentry;

      for (const error of pending.splice(0)) reportBrowserError(error);
    },
    catch: (cause) => new BrowserOperationError({ operation: "diagnostics initialization", cause }),
  }).pipe(
    Effect.tapError(() =>
      Effect.sync(() => {
        failed = true;
        pending.length = 0;
      }),
    ),
    Effect.ensuring(
      Effect.sync(() => {
        window.removeEventListener("error", startupError);
        window.removeEventListener("unhandledrejection", startupRejection);
      }),
    ),
  );
}
