import type { ErrorEvent } from "@sentry/browser";

export function createDiagnosticFilter({ now = Date.now } = {}) {
  const repeats = new Map<string, { start: number; count: number }>();

  return function filter(event: ErrorEvent): ErrorEvent | null {
    const key = JSON.stringify([event.fingerprint, event.exception?.values]).slice(0, 4000);
    const previous = repeats.get(key);
    const time = now();
    const entry =
      previous && time - previous.start < 60_000
        ? { start: previous.start, count: previous.count + 1 }
        : { start: time, count: 1 };

    // Re-inserting moves this key to the end of the Map's iteration order, so the
    // `.keys().next()` eviction below always removes the actual oldest key, not this one.
    repeats.delete(key);

    if (repeats.size === 100) {
      const oldest = repeats.keys().next();

      if (!oldest.done) repeats.delete(oldest.value);
    }

    repeats.set(key, entry);

    // Report on occurrence counts 1, 2, 4, 8, 16... (exponential backoff), so a repeating
    // error doesn't flood Sentry while still surfacing as it keeps happening.
    if (!Number.isInteger(Math.log2(entry.count))) return null;

    return {
      ...event,
      user: { ip_address: null },
      request: event.request?.url
        ? { url: event.request.url.split("?")[0]?.split("#")[0] ?? "" }
        : {},
      extra: { occurrencesInWindow: entry.count },
      breadcrumbs: [],
    };
  };
}
