import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtemp, mkdir, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Application, TSConfigReader } from "typedoc";

await test("API reference generation traverses nested glob entry points with the patched matcher", async () => {
  const directory = await mkdtemp(join(tmpdir(), "barrel-reference-"));

  try {
    await mkdir(join(directory, "src", "nested"), { recursive: true });
    await writeFile(
      join(directory, "src", "index.ts"),
      "export interface PublicConfig { enabled: boolean }\n",
    );
    await writeFile(
      join(directory, "src", "nested", "feature.ts"),
      "export function publicFeature(): boolean { return true }\n",
    );
    await writeFile(
      join(directory, "tsconfig.json"),
      JSON.stringify({ compilerOptions: { strict: true, types: [] }, include: ["src/**/*.ts"] }),
    );
    const app = await Application.bootstrapWithPlugins(
      {
        entryPoints: [join(directory, "src", "**", "{index,feature}.ts")],
        tsconfig: join(directory, "tsconfig.json"),
        logLevel: "Error",
      },
      [new TSConfigReader()],
    );
    const project = await app.convert();

    assert.ok(project);
    const names = Object.values(project.reflections).map((reflection) => reflection.name);

    assert.ok(names.includes("PublicConfig"));
    assert.ok(names.includes("publicFeature"));
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
