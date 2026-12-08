import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/browser",
  fullyParallel: false,
  workers: 1,
  use: { baseURL: "http://127.0.0.1:4330/docs/", reducedMotion: "reduce" },
  webServer: {
    command: "pnpm exec astro preview --host 127.0.0.1 --port 4330 --ignore-lock",
    url: "http://127.0.0.1:4330/docs/",
    env: { ASTRO_PREVIEW_BACKGROUND: "0" },
    reuseExistingServer: !process.env["CI"],
  },
});
