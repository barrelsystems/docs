import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

await test("snippet checks include titled and tilde fences", () => {
  const directory = mkdtempSync(join(tmpdir(), "barrel-docs-snippets-"));
  const content = join(directory, "src/content/docs");
  const script = fileURLToPath(new URL("./check.ts", import.meta.url));
  const cases = [
    { fence: "```ts", code: "const = ;", exit: 1 },
    { fence: '```ts title="Main process"', code: "const = ;", exit: 1 },
    { fence: '~~~json title="Manifest"', code: "{invalid}", exit: 1 },
    { fence: '```sh title="Terminal"', code: "if true; then", exit: 1 },
    { fence: '```ts title="Main process"', code: 'const version = "1.2.3";', exit: 0 },
    { fence: '~~~json title="Manifest"', code: '{"version":"1.2.3"}', exit: 0 },
  ];

  try {
    mkdirSync(content, { recursive: true });

    for (const item of cases) {
      writeFileSync(
        join(content, "guide.md"),
        item.fence + "\n" + item.code + "\n" + item.fence.slice(0, 3) + "\n",
      );
      const result = spawnSync(process.execPath, [script], { cwd: directory, encoding: "utf8" });

      assert.equal(result.status, item.exit, item.fence + "\n" + result.stderr);
    }
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
