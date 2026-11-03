import { defineConfig, devices } from "@playwright/test";

// E2E runs against the static export in ./out (run `npm run build` first).
export default defineConfig({
  testDir: "tests/e2e",
  use: { baseURL: "http://localhost:4173" },
  webServer: {
    command: "npx --yes serve@latest out -l 4173",
    url: "http://localhost:4173",
    reuseExistingServer: true,
    timeout: 90_000,
  },
  projects: [{ name: "mobile-chrome", use: { ...devices["Pixel 7"] } }],
});
