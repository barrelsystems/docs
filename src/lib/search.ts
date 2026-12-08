import * as Effect from "effect/Effect";
import * as Schema from "effect/Schema";
import { SearchError } from "./errors";

export interface SearchEntry {
  title: string;
  url: string;
  excerpt: string;
}

interface Pagefind {
  search(query: string): Promise<{
    results: { data(): Promise<{ url: string; meta: { title: string }; excerpt: string }> }[];
  }>;
}

// Pagefind's generated runtime module ships no type declarations; this predicate is
// the only check its shape can be verified against at runtime.
const PagefindModule = Schema.declare(
  (input: unknown): input is Pagefind =>
    typeof input === "object" &&
    input !== null &&
    "search" in input &&
    typeof input.search === "function",
);

let index: Promise<Pagefind> | undefined;

async function loadPagefindModule(path: string): Promise<Pagefind> {
  try {
    const pagefindModule: unknown = await import(/* @vite-ignore */ path);

    return Schema.decodeUnknownSync(PagefindModule)(pagefindModule);
  } catch (cause) {
    index = undefined;
    throw cause;
  }
}

function loadIndex() {
  const base = import.meta.env.BASE_URL;
  const path = (base.endsWith("/") ? base : base + "/") + "pagefind/pagefind.js";

  // The generated index is emitted after bundling and resolved under the public docs base.
  index ??= loadPagefindModule(path);

  return index;
}

export function searchDocumentation(query: string) {
  return Effect.gen(function* () {
    const pagefind = yield* Effect.tryPromise({
      try: loadIndex,
      catch: (cause) => new SearchError({ cause }),
    });
    const response = yield* Effect.tryPromise({
      try: () => pagefind.search(query),
      catch: (cause) => new SearchError({ cause }),
    });
    const results = yield* Effect.forEach(
      response.results.slice(0, 8),
      (result) =>
        Effect.tryPromise({
          try: () => result.data(),
          catch: (cause) => new SearchError({ cause }),
        }),
      { concurrency: 4 },
    );

    return results.map((result): SearchEntry => ({
      title: result.meta.title,
      url: result.url,
      excerpt: new DOMParser().parseFromString(result.excerpt, "text/html").body.textContent ?? "",
    }));
  });
}

export const suggestedDocumentation: SearchEntry[] = [
  {
    title: "Quickstart",
    url: "/docs/release-intelligence/quickstart/",
    excerpt: "Connect your first app",
  },
  {
    title: "SDKs",
    url: "/docs/getting-started/choose-your-integration/",
    excerpt: "Electron, Tauri and Swift",
  },
  { title: "CLI", url: "/docs/tools/cli/", excerpt: "Register and control releases" },
  { title: "MCP & agent skills", url: "/docs/tools/mcp/", excerpt: "Work from your editor" },
];
