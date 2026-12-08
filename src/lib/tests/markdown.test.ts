import assert from "node:assert/strict";
import { test } from "node:test";
import { articleMarkdown, markdownPath } from "../markdown.ts";

await test("root and nested Markdown routes stay under the documentation base", () => {
  assert.equal(markdownPath(""), "/docs/index.md");
  assert.equal(markdownPath("sdk/electron"), "/docs/sdk/electron.md");
});

await test("the export preserves the full article, including code and the final section", () => {
  const body =
    "## Install\n\n" +
    "\x60\x60\x60sh\nnpm install example\n\x60\x60\x60" +
    "\n\n## Recovery\n\nRetry from your project.";
  const result = articleMarkdown({
    data: { title: "Connect your app", description: "A complete guide." },
    body,
  });

  assert.equal(result, "# Connect your app\n\nA complete guide.\n\n" + body);
  assert.ok(result.endsWith("Retry from your project."));
});
