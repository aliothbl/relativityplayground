// Lighthouse CI (lighthouserc.json) on the built site, with the Chromium that Playwright installs
// unless CHROME_PATH is set. Phase 1 gate: mobile performance and accessibility >= 90.
import { spawnSync } from "node:child_process";
import { chromium } from "@playwright/test";

const env = { ...process.env, CHROME_PATH: process.env.CHROME_PATH || chromium.executablePath() };
const run = spawnSync("npx", ["--no-install", "lhci", "autorun"], { stdio: "inherit", env });
process.exit(run.status ?? 1);
