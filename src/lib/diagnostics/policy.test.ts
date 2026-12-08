import { test } from "node:test";
import assert from "node:assert/strict";
import { createDiagnosticFilter } from "./policy.ts";

await test("diagnostics remove browser credentials, query strings and breadcrumb content", () => {
  const filter = createDiagnosticFilter();
  const result = filter({
    type: undefined,
    user: { email: "private@example.com" },
    request: {
      url: "https://barrel.codes/docs/?token=secret#private",
      headers: { authorization: "secret" },
    },
    extra: { content: "private text" },
    breadcrumbs: [{ message: "private content" }],
  });

  assert.deepEqual(result?.user, { ip_address: null });
  assert.deepEqual(result?.request, { url: "https://barrel.codes/docs/" });
  assert.deepEqual(result?.extra, { occurrencesInWindow: 1 });
  assert.deepEqual(result?.breadcrumbs, []);
});

await test("repeated errors are bounded and recover after the reporting window", () => {
  let now = 0;
  const filter = createDiagnosticFilter({ now: () => now });
  const reports = Array.from({ length: 10 }, () =>
    filter({ type: undefined, fingerprint: ["same failure"] }),
  );

  assert.deepEqual(
    reports.map((report) => report?.extra?.["occurrencesInWindow"] ?? null),
    [1, 2, null, 4, null, null, null, 8, null, null],
  );
  now = 60_001;
  assert.equal(
    filter({ type: undefined, fingerprint: ["same failure"] })?.extra?.["occurrencesInWindow"],
    1,
  );
});
