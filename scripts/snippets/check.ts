import { readdirSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import ts from "typescript";
import { defineMdastPlugin, markdownToMdast } from "satteri";

const contentRoot = "src/content/docs";
const skip = new Set(["404.md"]);

function markdownFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);

    if (entry.isDirectory()) return entry.name === "reference" ? [] : markdownFiles(path);

    return entry.name.endsWith(".md") && !skip.has(entry.name) ? [path] : [];
  });
}

function checkTypeScript(code: string): string | undefined {
  const { diagnostics } = ts.transpileModule(code, {
    reportDiagnostics: true,
    compilerOptions: { module: ts.ModuleKind.ESNext, jsx: ts.JsxEmit.Preserve },
  });

  return diagnostics?.[0] && ts.flattenDiagnosticMessageText(diagnostics[0].messageText, " ");
}

function checkJson(code: string): string | undefined {
  try {
    JSON.parse(code);

    return undefined;
  } catch (cause) {
    return cause instanceof Error ? cause.message : "invalid JSON";
  }
}

function checkShell(code: string): string | undefined {
  try {
    execFileSync("bash", ["-n"], { input: code, stdio: ["pipe", "ignore", "pipe"] });

    return undefined;
  } catch (cause) {
    return cause instanceof Error ? cause.message : "invalid shell syntax";
  }
}

const checks: Record<string, (code: string) => string | undefined> = {
  ts: checkTypeScript,
  tsx: checkTypeScript,
  js: checkTypeScript,
  jsx: checkTypeScript,
  json: checkJson,
  sh: checkShell,
  bash: checkShell,
  shell: checkShell,
};

let failures = 0;
let checked = 0;

for (const file of markdownFiles(contentRoot)) {
  const source = readFileSync(file, "utf8");
  const validate = defineMdastPlugin({
    name: "validate-code-snippets",
    code(node) {
      const language = node.lang;
      const check = language ? checks[language] : undefined;

      if (!check) return;

      checked += 1;
      const problem = check(node.value);

      if (problem) {
        failures += 1;
        console.error(`${file}: invalid ${language} snippet: ${problem}`);
      }
    },
  });

  markdownToMdast(source, { mdastPlugins: [validate] });
}

if (failures > 0) throw new Error(`${failures} snippet(s) failed validation.`);

console.log(`Checked ${checked} supported-language snippets.`);
