// Records the README demo GIF: the Space Trip guided tour, then the spacetime fabric.
// Usage: npm run readme-gif  (builds, serves dist/ on :4331, records, writes ../.github/readme/demo.gif)
// Needs ffmpeg on PATH. The video is recorded at 360×740 (the mobile layout the site is designed for).
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { chromium } from "@playwright/test";

const PORT = 4331;
const BASE = `http://localhost:${PORT}`;
const OUT = resolve(import.meta.dirname, "../../.github/readme/demo.gif");
const SIZE = { width: 360, height: 740 };

async function waitForServer(url, ms = 30_000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {
      // not up yet
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`server did not start: ${url}`);
}

async function hydrated(page, testId) {
  await page
    .locator("astro-island[ssr]")
    .first()
    .waitFor({ state: "detached" })
    .catch(() => {});
  await page
    .getByTestId(testId)
    .and(page.locator('[data-loaded="true"]'))
    .waitFor();
}

const server = spawn(
  "npx",
  ["--no-install", "astro", "preview", "--port", String(PORT), "--ignore-lock"],
  {
    stdio: "ignore",
    detached: true,
  },
);
const work = mkdtempSync(join(tmpdir(), "readme-gif-"));
try {
  await waitForServer(`${BASE}/en/`);
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: SIZE,
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
    colorScheme: "dark",
    recordVideo: { dir: work, size: SIZE },
  });
  const page = await context.newPage();
  const pause = (ms) => page.waitForTimeout(ms);

  await page.goto(`${BASE}/en/space-trip/`);
  await hydrated(page, "space-trip");
  await pause(1200);
  await page.getByTestId("tour-start").click();
  // Steps: Mars → Proxima at 50% → Proxima at 99% (launch, watch the clocks) → the twins → your turn.
  const scrollTo = (testId) =>
    page
      .getByTestId(testId)
      .evaluate((el) =>
        el.scrollIntoView({ behavior: "smooth", block: "center" }),
      );
  for (const wait of [1800, 1800]) {
    await pause(wait);
    await page.getByTestId("tour-next").click();
  }
  await pause(1800);
  await scrollTo("launch-clocks");
  await pause(800);
  await page.getByTestId("launch-button").click();
  await pause(3500);
  await page.getByTestId("tour-next").click();
  await pause(600);
  await scrollTo("twin-ages");
  await pause(2500);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "smooth" }));
  await pause(800);

  await page.goto(`${BASE}/en/spacetime-fabric/?v=1&o=black-hole`);
  await hydrated(page, "fabric");
  await pause(3000);

  await context.close();
  await browser.close();

  const video = readdirSync(work).find((f) => f.endsWith(".webm"));
  if (!video) throw new Error("no video recorded");
  mkdirSync(resolve(OUT, ".."), { recursive: true });
  const filter =
    "fps=8,scale=320:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=64[p];[b][p]paletteuse=dither=bayer:bayer_scale=4";
  const ff = spawnSync(
    "ffmpeg",
    [
      "-y",
      "-loglevel",
      "error",
      "-ss",
      "0.6",
      "-i",
      join(work, video),
      "-vf",
      filter,
      "-loop",
      "0",
      OUT,
    ],
    {
      stdio: "inherit",
    },
  );
  if (ff.status !== 0) throw new Error("ffmpeg failed");
  console.log(`wrote ${OUT} (${(statSync(OUT).size / 1024).toFixed(0)} KiB)`);
} finally {
  rmSync(work, { recursive: true, force: true });
  try {
    process.kill(-server.pid);
  } catch {
    // already gone
  }
}
