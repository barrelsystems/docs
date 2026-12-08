import * as Effect from "effect/Effect";
import * as Cause from "effect/Cause";
import { reportBrowserError } from "./diagnostics/client";
import { BrowserOperationError } from "./errors";

/** Browser promises preserve the complete Effect cause at their terminal boundary. */
export async function runClientEffect<A, E>(
  program: Effect.Effect<A, E>,
  { signal }: { signal?: AbortSignal } = {},
) {
  const exit = await Effect.runPromiseExit(program, { signal });

  if (exit._tag === "Success") return exit.value;
  if (signal?.aborted && Cause.hasInterruptsOnly(exit.cause))
    throw new DOMException("Request cancelled", "AbortError");

  throw new Error("Browser operation failed", { cause: exit.cause });
}

/**
 * Wraps a DOM event-listener callback so a thrown error is reported instead
 * of becoming a silent, uncaught browser error. Framework/global callbacks
 * must stay synchronous; only the failure itself crosses this boundary.
 */
export function guardBrowserCallback<A extends readonly unknown[]>(
  operation: string,
  run: (...args: A) => void,
  recover?: () => void,
): (...args: A) => void {
  return (...args) => {
    try {
      run(...args);
    } catch (cause) {
      reportBrowserError(new BrowserOperationError({ operation, cause }));

      if (recover) {
        try {
          recover();
        } catch (recoveryCause) {
          reportBrowserError(
            new BrowserOperationError({ operation: `${operation} recovery`, cause: recoveryCause }),
          );
        }
      }
    }
  };
}

/** Runs an Effect for its side effects, reporting any failure instead of throwing into the caller. */
export function runBrowserEffect<A, E>(program: Effect.Effect<A, E>): void {
  // oxlint-disable-next-line promise/prefer-await-to-then -- synchronous framework entrypoint
  runClientEffect(program).catch(reportBrowserError);
}

export { reportBrowserError } from "./diagnostics/client";
