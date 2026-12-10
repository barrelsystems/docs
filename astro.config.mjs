// @ts-check
import { copyFile } from "node:fs/promises";
import { sentryVitePlugin } from "@sentry/bundler-plugins/vite";
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import tailwindcss from "@tailwindcss/vite";
import react from "@astrojs/react";
import { satteri } from "@astrojs/markdown-satteri";
import { defineHastPlugin } from "satteri";
import { FontaineTransform } from "fontaine";
import starlightTypeDoc from "starlight-typedoc";

const uploadSourceMaps = Boolean(process.env["SENTRY_AUTH_TOKEN"]);

const focusableTables = defineHastPlugin({
  name: "focusable-tables",
  element: {
    filter: ["table"],
    visit(node, context) {
      context.setProperty(node, "tabIndex", 0);
    },
  },
});

export default defineConfig({
  markdown: { processor: satteri({ hastPlugins: [focusableTables] }) },
  site: "https://barrel.codes",
  vite: {
    build: { sourcemap: uploadSourceMaps ? "hidden" : false },
    plugins: [
      sentryVitePlugin({
        disable: !uploadSourceMaps,
        org: process.env["SENTRY_ORG"] ?? "",
        project: process.env["SENTRY_PROJECT"] ?? "",
        authToken: process.env["SENTRY_AUTH_TOKEN"] ?? "",
        telemetry: false,
        sourcemaps: {
          disable: process.env["SENTRY_AUTH_TOKEN"] ? false : "disable-upload",
          filesToDeleteAfterUpload: ["./dist/**/*.map"],
        },
        release: {
          ...(process.env["PUBLIC_SENTRY_RELEASE"]
            ? { name: process.env["PUBLIC_SENTRY_RELEASE"] }
            : {}),
          create: Boolean(process.env["SENTRY_AUTH_TOKEN"]),
          finalize: Boolean(process.env["SENTRY_AUTH_TOKEN"]),
        },
      }),
      tailwindcss(),
      FontaineTransform.vite({
        fallbacks: {
          "iA Writer Quattro V": ["Arial"],
          "iA Writer Mono V": ["Courier New"],
          "Host Grotesk": ["Arial"],
        },
        resolvePath: (id) => new URL(id, new URL("./src/styles/", import.meta.url)),
      }),
    ],
  },
  base: "/docs",
  // The domain route forwards /docs unchanged, so assets retain that directory.
  outDir: "./dist/docs",
  integrations: [
    {
      name: "asset-response-headers",
      hooks: {
        "astro:build:done": async ({ dir }) => {
          // HTML keeps the /docs prefix; Workers reads header rules at the assets root above it.
          await copyFile(new URL("_headers", dir), new URL("../_headers", dir));
        },
      },
    },
    react(),
    starlight({
      title: "Barrel",
      titleDelimiter: "·",
      description:
        "Documentation for Barrel’s desktop application infrastructure. Keep your updater and hosting. Understand releases and installations from your app’s update reports.",
      favicon: "/favicon.svg",
      customCss: ["./src/styles/docs.css"],
      credits: false,
      expressiveCode: {
        themes: [
          {
            name: "barrel",
            type: "dark",
            colors: { "editor.foreground": "#f4f5f4", "editor.background": "#0c1111" },
            tokenColors: [
              {
                scope: ["keyword", "storage", "entity.name.function", "support.function"],
                settings: { foreground: "#a9d0fa" },
              },
              { scope: ["string"], settings: { foreground: "#edc99a" } },
              { scope: ["comment"], settings: { foreground: "#969e9a" } },
            ],
          },
        ],
        useStarlightDarkModeSwitch: false,
        defaultProps: { frame: "code" },
        styleOverrides: {
          borderColor: "var(--barrel-border)",
          codeFontSize: "13px",
          codeFontFamily: "var(--sl-font-mono)",
          codeLineHeight: "1.5385",
          codePaddingBlock: "20px",
          codePaddingInline: "20px",
          uiFontFamily: "var(--sl-font)",
        },
        plugins: [
          {
            name: "Code labels",
            hooks: {
              postprocessRenderedBlock: ({ renderData }) => {
                const block = renderData.blockAst;
                const viewport =
                  block.tagName === "pre"
                    ? block
                    : block.children.find(
                        (node) => node.type === "element" && node.tagName === "pre",
                      );

                if (viewport?.type === "element") viewport.properties.tabIndex = 0;
              },
              preprocessMetadata: ({ codeBlock }) => {
                const labels = new Map([
                  ["sh", "Terminal"],
                  ["bash", "Terminal"],
                  ["shell", "Terminal"],
                  ["ts", "TypeScript"],
                  ["typescript", "TypeScript"],
                  ["js", "JavaScript"],
                  ["json", "JSON"],
                  ["rust", "Rust"],
                  ["swift", "Swift"],
                ]);

                codeBlock.props.title ??= labels.get(codeBlock.language) ?? codeBlock.language;
              },
            },
          },
        ],
      },
      routeMiddleware: "./src/routeData.ts",
      plugins: [
        starlightTypeDoc({
          entryPoints: ["./node_modules/@barrel-kit/electron/dist/index.d.ts"],
          tsconfig: "./tsconfig.typedoc.json",
          output: "reference/electron",
          sidebar: { label: "Electron API", collapsed: true },
          typeDoc: {
            name: "Electron API",
            entryFileName: "index",
            disableSources: true,
            sort: ["alphabetical"],
          },
        }),
      ],
      components: {
        Head: "./src/components/Head.astro",
        PageFrame: "./src/components/PageFrame.astro",
        Header: "./src/components/Header.astro",
        Sidebar: "./src/components/Sidebar.astro",
        TableOfContents: "./src/components/ReadingGuide.astro",
        MobileTableOfContents: "./src/components/MobileTableOfContents.astro",
        Footer: "./src/components/Footer.astro",
        PageTitle: "./src/components/PageTitle.astro",
        ThemeProvider: "./src/components/ThemeProvider.astro",
        ThemeSelect: "./src/components/Empty.astro",
      },
      head: [
        { tag: "meta", attrs: { name: "theme-color", content: "#080d0c" } },
        {
          tag: "link",
          attrs: {
            rel: "alternate",
            type: "text/plain",
            title: "Documentation for AI agents",
            href: "https://barrel.codes/docs/llms.txt",
          },
        },
      ],
      sidebar: [
        {
          label: "Start here",
          items: [
            { label: "Introduction", slug: "" },
            { label: "Choose your integration", slug: "getting-started/choose-your-integration" },
          ],
        },
        {
          label: "Release Intelligence",
          items: [
            { label: "Overview", slug: "release-intelligence" },
            { label: "Quickstart", slug: "release-intelligence/quickstart" },
            { label: "Your first release", slug: "release-intelligence/first-release" },
            { label: "Fleet & installations", slug: "release-intelligence/fleet" },
            { label: "Insights", slug: "release-intelligence/insights" },
            { label: "Troubleshooting", slug: "release-intelligence/troubleshooting" },
          ],
        },
        {
          label: "SDKs",
          items: [
            { label: "Electron", slug: "sdk/electron" },
            { label: "Tauri", slug: "sdk/tauri" },
            { label: "Swift", slug: "sdk/swift" },
          ],
        },
        {
          label: "Tools",
          items: [
            { label: "CLI", slug: "tools/cli" },
            { label: "MCP & agent skills", slug: "tools/mcp" },
          ],
        },
        {
          label: "Reference",
          collapsed: true,
          items: [
            { label: "Electron API", slug: "reference/electron" },
            { label: "HTTP API", slug: "tools/api" },
          ],
        },
        {
          label: "Platform",
          collapsed: true,
          items: [
            { label: "Projects & channels", slug: "platform/projects" },
            { label: "Credentials", slug: "platform/credentials" },
            { label: "Account & security", slug: "platform/account" },
          ],
        },
      ],
    }),
  ],
});
