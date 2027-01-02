import { expect, type Page, test } from "@playwright/test";
import { measureFps, recordAttribute } from "./fps";

async function openTrip(page: Page, query: string) {
  await page.goto(`/space-trip/${query}`);
  await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
  await expect(page.getByTestId("space-trip")).toHaveAttribute(
    "data-loaded",
    "true",
  );
}

test.describe("frame rate (×4 CPU throttling)", () => {
  test("contraction: the shrink animation holds 55+ fps", async ({ page }) => {
    await openTrip(page, "?v=1&d=proxima&g=0.5&see=contraction");
    await page.getByTestId("contraction").scrollIntoViewIfNeeded();
    // Warm the lazy Motion chunk so the measurement times animation, not loading.
    await page.getByTestId("stop-ninety").click();
    await expect(page.getByTestId("contraction")).toHaveAttribute(
      "data-shown",
      /^0\.43/,
    );
    const stops = [
      "stop-ninety-nine",
      "stop-half",
      "stop-four-nines",
      "stop-ninety",
    ];
    const seen = await recordAttribute(
      page,
      "contraction",
      "data-shown",
      async () => {
        const { median, frames } = await measureFps(page, async () => {
          for (const id of stops) {
            await page.getByTestId(id).click();
            await page.waitForTimeout(600);
          }
        });
        console.log(
          `contraction: median ${median.toFixed(1)} fps over ${frames} frames`,
        );
        expect(median).toBeGreaterThanOrEqual(55);
      },
      0,
    );
    // It really animated: many in-between values, not four jumps.
    expect(seen.length).toBeGreaterThan(stops.length * 4);
  });

  test("contraction: reduced motion jumps straight to the end state", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openTrip(page, "?v=1&d=proxima&g=0.5&see=contraction");
    const view = page.getByTestId("contraction");
    const seen = await recordAttribute(page, "contraction", "data-shown", () =>
      page.getByTestId("stop-ninety-nine").click(),
    );
    expect(seen).toHaveLength(2);
    expect(seen[1]).toBe(await view.getAttribute("data-factor"));
  });

  test("doppler: dragging the slider redraws at 55+ fps", async ({ page }) => {
    await openTrip(page, "?v=1&d=proxima&g=0.5&see=colors");
    const box = await page.getByTestId("speed-slider").boundingBox();
    if (!box) throw new Error("slider not laid out");
    const y = box.y + box.height / 2;
    const ahead = page.getByTestId("doppler-ahead");
    const before = await ahead.textContent();
    const { median, frames } = await measureFps(page, async () => {
      await page.mouse.move(box.x + 4, y);
      await page.mouse.down();
      for (let i = 0; i <= 60; i++) {
        await page.mouse.move(box.x + 4 + ((box.width - 8) * i) / 60, y);
        await page.waitForTimeout(40);
      }
      await page.mouse.up();
    });
    console.log(
      `doppler: median ${median.toFixed(1)} fps over ${frames} frames`,
    );
    expect(await ahead.textContent()).not.toBe(before);
    expect(median).toBeGreaterThanOrEqual(55);
  });

  test("doppler: reduced motion keeps the picture but drops the marker transition", async ({
    page,
  }) => {
    const duration = () =>
      page
        .getByTestId("doppler-marker-behind")
        .evaluate((el) => getComputedStyle(el).transitionDuration);
    await openTrip(page, "?v=1&d=proxima&g=0.5&see=colors");
    expect(await duration()).not.toBe("0s");
    await page.emulateMedia({ reducedMotion: "reduce" });
    expect(await duration()).toBe("0s");
    await expect(page.getByTestId("doppler-behind")).toContainText("866 nm");
  });

  test("aberration: the rolling starfield holds 55+ fps", async ({ page }) => {
    await openTrip(page, "?v=1&d=proxima&g=0.01&see=stars");
    const view = page.getByTestId("aberration-view");
    await view.scrollIntoViewIfNeeded();
    await expect(view).toHaveAttribute("data-running", "true");
    const before = Number(await view.getAttribute("data-frames"));
    const { median, frames } = await measureFps(page, async () => {});
    console.log(
      `aberration: median ${median.toFixed(1)} fps over ${frames} frames`,
    );
    expect(median).toBeGreaterThanOrEqual(55);
    // The canvas itself redrew on (almost) every frame, not just the empty rAF probe.
    expect(
      Number(await view.getAttribute("data-frames")) - before,
    ).toBeGreaterThan(frames * 0.9);
  });

  test("aberration: reduced motion draws one static frame", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openTrip(page, "?v=1&d=proxima&g=0.01&see=stars");
    const view = page.getByTestId("aberration-view");
    await view.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1000);
    await expect(view).toHaveAttribute("data-frames", "1");
    await expect(view).toHaveAttribute("data-running", "false");
  });

  test("aberration: the loop stops when the panel is off screen", async ({
    page,
  }) => {
    await openTrip(page, "?v=1&d=proxima&g=0.01&see=stars");
    const view = page.getByTestId("aberration-view");
    await view.scrollIntoViewIfNeeded();
    await expect(view).toHaveAttribute("data-running", "true");
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(view).toHaveAttribute("data-running", "false");
    const frames = await view.getAttribute("data-frames");
    await page.waitForTimeout(500);
    await expect(view).toHaveAttribute("data-frames", frames ?? "");
  });
});

test.describe("frame rate, Didactic Lab delivery 3A (×4 CPU throttling)", () => {
  for (const [module, root, moving] of [
    ["train-light", "train-light", "lab-photon"],
    ["light-clock", "light-clock", "lc-train-clock"],
  ] as const) {
    test(`3A-fps: ${module} animation holds 55+ fps`, async ({ page }) => {
      await page.goto(`/lab/${module}/?v=1&s=explore&a=1`);
      await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
      // Re-query after hydration settles (the island may re-render from the URL state).
      await expect(page.getByTestId(root)).toHaveAttribute(
        "data-step",
        "explore",
      );
      await page.getByTestId("lab-scene").scrollIntoViewIfNeeded();
      const x0 = await page.getByTestId(moving).getAttribute("data-x");
      const { median, frames } = await measureFps(page, async () => {
        await page.getByTestId("lab-play").click();
      });
      console.log(
        `${module}: median ${median.toFixed(1)} fps over ${frames} frames`,
      );
      expect(median).toBeGreaterThanOrEqual(55);
      // It really animated.
      expect(await page.getByTestId(moving).getAttribute("data-x")).not.toBe(
        x0,
      );
    });
  }
});

test.describe("frame rate, Didactic Lab delivery 3B (×4 CPU throttling)", () => {
  // The heaviest picture of each module: fastest/longest trip, five events with cone and hyperbolas.
  for (const [module, query, moving, attr] of [
    ["simultaneity", "a=0", "lab-person-train", "data-x"],
    ["twins-live", "a=1&d=6&sv=0.95", "tw-ship", "data-x"],
    [
      "minkowski",
      "a=0&hy=1&sel=2&n=5&x3=-2&t3=2&x4=2&t4=-2&x5=-3&t5=-1",
      "mk-now-you",
      "data-now",
    ],
  ] as const) {
    test(`3B-fps: ${module} animation holds 55+ fps`, async ({ page }) => {
      await page.goto(`/lab/${module}/?v=1&s=explore&${query}`);
      await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
      await expect(page.getByTestId(module)).toHaveAttribute(
        "data-step",
        "explore",
      );
      await page.getByTestId("lab-scene").scrollIntoViewIfNeeded();
      const x0 = await page.getByTestId(moving).getAttribute(attr);
      const { median, frames } = await measureFps(page, async () => {
        await page.getByTestId("lab-play").click();
      });
      console.log(
        `${module}: median ${median.toFixed(1)} fps over ${frames} frames`,
      );
      expect(median).toBeGreaterThanOrEqual(55);
      // It really animated.
      expect(await page.getByTestId(moving).getAttribute(attr)).not.toBe(x0);
    });
  }
});

test.describe("frame rate, Didactic Lab delivery 3C (×4 CPU throttling)", () => {
  // web/scenarios/starflight-renderer: fewer stars on a slow device, and the readings keep them all.
  test("3C-fps: starflight keeps flying and never draws under 1,500 stars", async ({
    page,
  }) => {
    await page.goto("/lab/starflight/?v=1&s=explore&a=1&f=1");
    const root = page.getByTestId("starflight");
    await expect(root).toHaveAttribute("data-loaded", "true");
    await page.getByTestId("lab-scene").scrollIntoViewIfNeeded();
    const { median, frames } = await measureFps(page, async () => {
      await page.getByTestId("lab-play").click();
    }, 6000);
    const drawn = Number(await root.getAttribute("data-drawn"));
    console.log(
      `starflight: median ${median.toFixed(1)} fps over ${frames} frames, ${drawn} stars`,
    );
    expect(drawn).toBeGreaterThanOrEqual(1500);
    expect(drawn).toBeLessThanOrEqual(8920);
    await expect(page.getByTestId("lab-description")).toContainText("8,920");
    expect(
      Number(await page.getByTestId("sf-flown").getAttribute("data-ly")),
    ).toBeGreaterThan(0);
    expect(median).toBeGreaterThanOrEqual(55);
  });

  // web/scenarios/general-relativity-access
  test("3C-fps: general-relativity animation holds 55+ fps", async ({
    page,
  }) => {
    await page.goto("/lab/general-relativity/?v=1&s=explore&a=1&f=1&ac=20");
    await expect(page.getByTestId("general-relativity")).toHaveAttribute(
      "data-loaded",
      "true",
    );
    await page.getByTestId("lab-scene").scrollIntoViewIfNeeded();
    const { median, frames } = await measureFps(page, async () => {
      await page.getByTestId("lab-play").click();
    });
    console.log(
      `general-relativity: median ${median.toFixed(1)} fps over ${frames} frames`,
    );
    expect(median).toBeGreaterThanOrEqual(55);
    expect(
      Number(await page.getByTestId("gr-space-light").getAttribute("data-x")),
    ).toBeGreaterThan(0);
  });
});
