import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  forbidOnly: !!process.env["CI"],
  retries: process.env["CI"] ? 1 : 0,
  use: { baseURL: "http://localhost:4329" },
  projects: [{ name: "mobile", use: { ...devices["Pixel 7"], viewport: { width: 360, height: 740 } } }],
  webServer: {
    command: "npm run build && npx astro preview --port 4329 --ignore-lock",
    url: "http://localhost:4329/en/",
    reuseExistingServer: !process.env["CI"],
    timeout: 120_000,
  },
});
