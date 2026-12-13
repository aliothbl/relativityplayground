import { readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { JULIAN_YEAR } from "../src/physics/constants";

type VectorCase = {
  fn: string;
  input: { gap?: number };
  expected: { gamma?: number };
};
const vectors = JSON.parse(
  readFileSync(
    new URL("../../python/test-vectors.json", import.meta.url),
    "utf8",
  ),
) as {
  cases: VectorCase[];
};

/** Islands are inert until hydrated; the scenario also marks when it has read the URL. */
async function open(page: Page, query = "") {
  await page.goto(`/en/space-trip/${query}`);
  await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
  await expect(page.getByTestId("space-trip")).toHaveAttribute(
    "data-loaded",
    "true",
  );
}

test.describe("space trip", () => {
  test("url-state: loading a scenario URL restores inputs and results", async ({
    page,
  }) => {
    await open(page, "?v=1&d=andromeda&g=0.000001");
    await expect(page.getByTestId("summary-destination")).toHaveText(
      "Andromeda",
    );
    await expect(page.getByTestId("summary-speed")).toHaveText(
      "99.9999% of light speed",
    );
    await expect(page.getByTestId("result-earth")).toHaveText(
      "2.54 million years",
    );
    await expect(page.getByTestId("result-traveler")).toHaveText("3,590 years");
    // The URL stays canonical (replaceState; the no-new-history check lives with the inputs, task 3.0).
    expect(new URL(page.url()).searchParams.get("g")).toBe("0.000001");
  });

  test("url-state: custom distance and round trip survive a reload", async ({
    page,
  }) => {
    await open(page, "?v=1&d=custom&dist=12&unit=ly&g=0.01&rt=1&ta=8&wa=35");
    const ids = [
      "summary-destination",
      "summary-speed",
      "result-earth",
      "result-traveler",
    ];
    const before = await Promise.all(
      ids.map((id) => page.getByTestId(id).textContent()),
    );
    await page.reload();
    await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
    await expect(page.getByTestId("space-trip")).toHaveAttribute(
      "data-loaded",
      "true",
    );
    for (const [i, id] of ids.entries())
      await expect(page.getByTestId(id)).toHaveText(before[i] ?? "");
    await expect(page.getByTestId("summary-destination")).toHaveText(
      "12 light-years",
    );
    const q = new URL(page.url()).searchParams;
    expect([q.get("rt"), q.get("ta"), q.get("wa")]).toEqual(["1", "8", "35"]);
  });

  test("url-state: an invalid URL falls back to the default scenario", async ({
    page,
  }) => {
    await open(page, "?v=1&d=pluto&g=7");
    await expect(page.getByTestId("summary-destination")).toHaveText(
      "Proxima Centauri",
    );
    await expect(page.getByTestId("summary-speed")).toHaveText(
      "50% of light speed",
    );
    expect(new URL(page.url()).searchParams.get("d")).toBe("proxima");
  });

  test("url-state: a car-speed link shows a non-zero speed", async ({
    page,
  }) => {
    await open(page, "?v=1&d=moon&g=0.9999995459");
    await expect(page.getByTestId("summary-speed")).not.toHaveText(
      "0% of light speed",
    );
  });

  test("near-c: the slider reaches 99.9999% and γ matches the vector value", async ({
    page,
  }) => {
    await open(page);
    const thumb = page.getByTestId("speed-thumb");
    await thumb.focus();
    await page.keyboard.press("End");
    await expect(page.getByTestId("speed-readout")).toHaveText(
      "99.9999% of light speed",
    );
    expect(new URL(page.url()).searchParams.get("g")).toBe("0.000001");
    const expected = vectors.cases.find(
      (c) => c.fn === "lorentz_factor" && c.input.gap === 1e-6,
    )?.expected.gamma;
    expect(expected).toBeDefined();
    const shown = Number(
      (await page.getByTestId("result-gamma").textContent())?.replaceAll(
        ",",
        "",
      ),
    );
    expect(Math.abs(shown - (expected ?? 0)) / (expected ?? 1)).toBeLessThan(
      1e-6,
    );
    // Keyboard steps move the speed down again; Home is the slowest end.
    await page.keyboard.press("Home");
    await expect(page.getByTestId("speed-readout")).toHaveText(
      "0.00001% of light speed",
    );
  });

  test("near-c: arrow keys move the slider away from a stop in both directions", async ({
    page,
  }) => {
    await open(page); // default speed 50% is a labelled stop
    const thumb = page.getByTestId("speed-thumb");
    const readout = page.getByTestId("speed-readout");
    await thumb.focus();
    await page.keyboard.press("ArrowRight");
    await expect(readout).not.toHaveText("50% of light speed");
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("ArrowLeft");
    await expect(readout).not.toHaveText("50% of light speed");
    const slower = Number(await thumb.getAttribute("aria-valuenow"));
    expect(slower).toBeLessThan(500);
    await page.getByTestId("stop-ninety-nine").click();
    await thumb.focus();
    await page.keyboard.press("ArrowRight");
    await expect(readout).not.toHaveText("99% of light speed");
  });

  test("near-c: dragging slowly through the 90% stop never jumps back and lands exactly on it", async ({
    page,
  }) => {
    await open(page);
    const box = await page.getByTestId("speed-slider").boundingBox();
    if (!box) throw new Error("slider not laid out");
    const thumb = page.getByTestId("speed-thumb");
    const y = box.y + box.height / 2;
    const xAt = (pos: number) => box.x + (box.width * pos) / 1000;
    await page.mouse.move(xAt(500), y);
    await page.mouse.down();
    let last = 0;
    for (let pos = 540; pos <= 575; pos += 1) {
      await page.mouse.move(xAt(pos), y);
      const now = Number(await thumb.getAttribute("aria-valuenow"));
      expect(now).toBeGreaterThanOrEqual(last);
      last = now;
    }
    await page.mouse.move(xAt(560), y);
    await page.mouse.up();
    await expect(page.getByTestId("speed-readout")).toHaveText(
      "90% of light speed",
    );
  });

  test("url-state: changing inputs rewrites the URL without adding history entries", async ({
    page,
  }) => {
    await open(page);
    const before = await page.evaluate(() => history.length);
    await page.getByTestId("stop-ninety-nine").click();
    await expect(page.getByTestId("speed-readout")).toHaveText(
      "99% of light speed",
    );
    await page.getByTestId("dest-moon").click();
    await page.getByTestId("trip-round").click();
    await page.getByTestId("age-traveler").fill("8");
    await expect
      .poll(() => new URL(page.url()).searchParams.toString())
      .toBe("v=1&d=moon&g=0.01&rt=1&ta=8&wa=20&see=contraction&look=fwd");
    expect(await page.evaluate(() => history.length)).toBe(before);
  });

  test("url-state: a custom distance typed in survives a reload; invalid input is flagged, not applied", async ({
    page,
  }) => {
    await open(page);
    await page.getByTestId("dest-custom").click();
    await page.getByTestId("custom-distance").fill("12");
    await page.getByTestId("custom-unit").selectOption("km");
    await expect(page.getByTestId("summary-destination")).toHaveText("12 km");
    await page.getByTestId("custom-distance").fill("-3");
    await expect(page.getByTestId("custom-distance")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    await expect(page.getByRole("alert")).toBeVisible();
    await expect(page.getByTestId("summary-destination")).toHaveText("12 km");
    await page.getByTestId("custom-distance").fill("12");
    await page.reload();
    await expect(page.getByTestId("space-trip")).toHaveAttribute(
      "data-loaded",
      "true",
    );
    await expect(page.getByTestId("dest-custom")).toHaveAttribute(
      "data-state",
      "on",
    );
    await expect(page.getByTestId("custom-distance")).toHaveValue("12");
    await expect(page.getByTestId("custom-unit")).toHaveValue("km");
  });

  test("url-state: re-selecting Custom brings back the shared link's distance", async ({
    page,
  }) => {
    await open(page, "?v=1&d=custom&dist=12&unit=km&g=0.5");
    await page.getByTestId("dest-moon").click();
    await page.getByTestId("dest-custom").click();
    await expect(page.getByTestId("summary-destination")).toHaveText("12 km");
    await expect(page.getByTestId("custom-unit")).toHaveValue("km");
  });

  test("url-state: a round-trip URL restores the trip mode and ages in the inputs", async ({
    page,
  }) => {
    await open(page, "?v=1&d=proxima&g=0.01&rt=1&ta=8&wa=35");
    await expect(page.getByTestId("trip-round")).toHaveAttribute(
      "data-state",
      "on",
    );
    await expect(page.getByTestId("age-traveler")).toHaveValue("8");
    await expect(page.getByTestId("age-twin")).toHaveValue("35");
    await expect(page.getByTestId("stop-ninety-nine")).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  test("proxima: 4.24 ly at 99% one way shows Earth ≈ 4.28 y and traveler ≈ 0.60 y", async ({
    page,
  }) => {
    await open(page);
    await page.getByTestId("dest-proxima").click();
    await page.getByTestId("stop-ninety-nine").click();
    await expect(page.getByTestId("summary-speed")).toHaveText(
      "99% of light speed",
    );
    await expect(page.getByTestId("result-earth")).toHaveText("4.28 years");
    const years = async (id: string) =>
      Number(await page.getByTestId(id).getAttribute("data-seconds")) /
      JULIAN_YEAR;
    expect(await years("result-earth")).toBeCloseTo(4.28, 2);
    expect(await years("result-traveler")).toBeCloseTo(0.6, 2);
    await expect(page.getByTestId("result-traveler")).toHaveText("221 days");
    await expect(page.getByTestId("result-gamma")).toHaveText("7.088812");
    await expect(page.getByTestId("result-difference")).toHaveText(
      "3.68 years",
    );
    await expect(page.getByTestId("comparison")).toHaveText(
      "That's 3 birthdays you skipped.",
    );
    await expect(page.getByTestId("twin-ages")).toHaveCount(0);
  });

  test("results: a slow trip says how far the clock is behind instead of birthdays", async ({
    page,
  }) => {
    await open(page, "?v=1&d=moon&g=0.999");
    await expect(page.getByTestId("comparison")).toContainText(
      "behind the clocks on Earth",
    );
  });

  test("twin: a round trip shows both ages (default 20) and aged avatars", async ({
    page,
  }) => {
    await open(page, "?v=1&d=proxima&g=0.01");
    await page.getByTestId("trip-round").click();
    await expect(page.getByTestId("age-traveler")).toHaveValue("20");
    await expect(page.getByTestId("age-twin")).toHaveValue("20");
    // Earth 8.57 y, traveler 1.21 y → 21 and 28.
    await expect(page.getByTestId("twin-summary")).toHaveText(
      "You are 21, your twin is 28.",
    );
    await expect(page.getByTestId("avatar-traveler")).toHaveAttribute(
      "data-bucket",
      "young",
    );
    await expect(page.getByTestId("avatar-twin")).toHaveAttribute(
      "data-bucket",
      "young",
    );
    await expect(
      page.getByRole("img", { name: "You (traveler), age 21" }),
    ).toBeVisible();
    // Near light speed from age 10: the traveler stays a child while the twin grows up.
    await page.getByTestId("age-traveler").fill("10");
    await page.getByTestId("age-twin").fill("10");
    await page.getByTestId("speed-thumb").focus();
    await page.keyboard.press("End");
    await expect(page.getByTestId("twin-summary")).toHaveText(
      "You are 10, your twin is 18.",
    );
    await expect(page.getByTestId("avatar-traveler")).toHaveAttribute(
      "data-bucket",
      "child",
    );
    await expect(page.getByTestId("avatar-twin")).toHaveAttribute(
      "data-bucket",
      "young",
    );
    await page.getByTestId("age-twin").fill("55");
    await expect(page.getByTestId("avatar-twin")).toHaveAttribute(
      "data-bucket",
      "senior",
    );
  });

  test("reduced-motion: Launch shows the final clocks at once, with no animation", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, "?v=1&d=proxima&g=0.01");
    await expect(page.getByTestId("results")).toBeVisible();
    await page.getByTestId("launch-button").click();
    // No waiting for an animation: the end state is there on the next frame.
    await expect(page.getByTestId("clock-earth-time")).toHaveText(
      "4.28 years",
      { timeout: 1000 },
    );
    await expect(page.getByTestId("clock-traveler-time")).toHaveText(
      "221 days",
      { timeout: 1000 },
    );
    await expect(page.getByTestId("launch-ship")).toHaveAttribute(
      "data-progress",
      "1",
    );
    await expect(page.getByTestId("launch-button")).toHaveText("Launch again");
  });

  test("launch: the clocks run together for about 3 s and inputs stay live", async ({
    page,
  }) => {
    await open(page, "?v=1&d=proxima&g=0.01");
    await expect(page.getByTestId("clock-earth-time")).toHaveText("0 seconds");
    await page.getByTestId("launch-button").click();
    await expect(page.getByTestId("launch-clocks")).toHaveAttribute(
      "aria-busy",
      "true",
    );
    // Mid-flight the ship is part-way, and the controls still respond.
    const progress = async () =>
      Number(
        await page.getByTestId("launch-ship").getAttribute("data-progress"),
      );
    await expect.poll(progress).toBeGreaterThan(0);
    expect(await progress()).toBeLessThan(1);
    await page.getByTestId("dest-mars").click();
    await expect(page.getByTestId("summary-destination")).toHaveText("Mars");
    await expect(page.getByTestId("launch-clocks")).toHaveAttribute(
      "aria-busy",
      "false",
      { timeout: 5000 },
    );
    await expect(page.getByTestId("clock-earth-time")).toHaveText(
      (await page.getByTestId("result-earth").textContent()) ?? "",
    );
  });

  test("launch: if the animation code cannot load, Launch still shows the end state", async ({
    page,
  }) => {
    await open(page, "?v=1&d=proxima&g=0.01");
    // Everything the page needed is loaded; block what Launch would fetch lazily (Motion).
    await page.route("**/_astro/*.js", (route) => route.abort());
    await page.getByTestId("launch-button").click();
    await expect(page.getByTestId("clock-earth-time")).toHaveText("4.28 years");
    await expect(page.getByTestId("launch-clocks")).toHaveAttribute(
      "aria-busy",
      "false",
    );
  });

  test("launch: on a round trip the ship turns at the destination and flies home nose first", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, "?v=1&d=proxima&g=0.01");
    await page.getByTestId("launch-button").click();
    await expect(page.getByTestId("launch-ship")).toHaveAttribute(
      "data-heading",
      "1",
    ); // one way: at the destination
    await page.getByTestId("trip-round").click();
    await page.getByTestId("launch-button").click();
    await expect(page.getByTestId("launch-ship")).toHaveAttribute(
      "data-progress",
      "1",
    );
    await expect(page.getByTestId("launch-ship")).toHaveAttribute(
      "data-heading",
      "-1",
    ); // back home, facing Earth
    await expect(page.getByTestId("launch-ship")).toHaveAttribute(
      "transform",
      /scale\(-1 1\)/,
    );
  });

  test("launch: a double tap runs one animation that finishes cleanly", async ({
    page,
  }) => {
    await open(page, "?v=1&d=proxima&g=0.01");
    await page.getByTestId("launch-button").dblclick();
    await expect(page.getByTestId("launch-ship")).toHaveAttribute(
      "data-progress",
      "1",
      { timeout: 5000 },
    );
    await expect(page.getByTestId("launch-clocks")).toHaveAttribute(
      "aria-busy",
      "false",
    );
    await expect(page.getByTestId("clock-earth-time")).toHaveText("4.28 years");
  });

  for (const theme of ["light", "dark"] as const) {
    test(`a11y: no serious or critical axe violations and no horizontal scroll at 360 px (${theme})`, async ({
      page,
    }) => {
      await page.addInitScript((t) => localStorage.setItem("theme", t), theme);
      await page.emulateMedia({ reducedMotion: "reduce" });
      const scan = async (state: string) => {
        const { violations } = await new AxeBuilder({ page }).analyze();
        const bad = violations
          .filter((v) => v.impact === "serious" || v.impact === "critical")
          .map(
            (v) =>
              `${state}: ${v.id} (${v.impact}) ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`,
          );
        expect(bad).toEqual([]);
        const overflow = await page.evaluate(
          () =>
            document.documentElement.scrollWidth -
            document.documentElement.clientWidth,
        );
        expect(overflow, `${state}: horizontal overflow`).toBeLessThanOrEqual(
          0,
        );
      };
      await open(page);
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      await scan("default");
      await page.getByTestId("dest-custom").click();
      await page.getByTestId("custom-distance").fill("-1");
      await expect(page.getByRole("alert")).toBeVisible();
      await scan("custom distance, invalid");
      await open(page, "?v=1&d=andromeda&g=0.000001&rt=1&ta=150&wa=150");
      await page.getByTestId("launch-button").click();
      await expect(page.getByTestId("launch-ship")).toHaveAttribute(
        "data-progress",
        "1",
      );
      await scan("round trip near c, after launch");
      // Worst case for text width: farthest custom distance, slowest speed, oldest twins.
      await open(
        page,
        "?v=1&d=custom&dist=100000000000&unit=ly&g=0.9999999&rt=1&ta=150&wa=150",
      );
      await page.getByTestId("launch-button").click();
      await expect(page.getByTestId("launch-ship")).toHaveAttribute(
        "data-progress",
        "1",
      );
      await scan("longest numbers, after launch");
    });
  }

  test("home links to the Space Trip", async ({ page }) => {
    await page.goto("/en/");
    await page.getByRole("link", { name: "Start the Space Trip" }).click();
    await expect(page).toHaveURL(/\/en\/space-trip\//);
  });
});

test.describe("see it: shorter trip", () => {
  test("see-contraction: the ruler follows the slider and see= round-trips through the URL", async ({
    page,
  }) => {
    await open(page, "?v=1&d=proxima&g=0.01&see=contraction");
    await expect(page.getByTestId("see-tab-contraction")).toHaveAttribute(
      "aria-selected",
      "true",
    );
    const ruler = page.getByTestId("contraction-ruler");
    await expect(ruler).toHaveText(
      "4.24 light-years becomes 0.60 light-years for you",
    );
    await page.getByTestId("stop-half").click();
    await expect(ruler).toHaveText(
      "4.24 light-years becomes 3.67 light-years for you",
    );
    await page.getByTestId("stop-four-nines").click();
    await expect(ruler).toHaveText(
      "4.24 light-years becomes 0.060 light-years for you",
    );
    await page.getByTestId("speed-thumb").focus();
    await page.keyboard.press("End"); // 99.9999%: about 2.2 light-days, shown in km
    await expect(ruler).toHaveText(
      "4.24 light-years becomes 56.7 billion km for you",
    );
    expect(new URL(page.url()).searchParams.get("see")).toBe("contraction");
    // Unknown tab values fall back to the default and the URL is rewritten.
    await open(page, "?v=1&d=proxima&g=0.01&see=warp");
    await expect
      .poll(() => new URL(page.url()).searchParams.get("see"))
      .toBe("contraction");
    await expect(ruler).toHaveText(
      "4.24 light-years becomes 0.60 light-years for you",
    );
  });

  test("see-contraction: the drawing shrinks with speed but never below its minimum width", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, "?v=1&d=proxima&g=0.5");
    const trip = page.getByTestId("contraction-trip");
    const ship = page.getByTestId("contraction-ship");
    const width = async (l: typeof trip) =>
      Number(await l.getAttribute("data-width"));
    const slowTrip = await width(trip);
    const slowShip = await width(ship);
    await page.getByTestId("stop-ninety-nine").click();
    await expect.poll(() => width(trip)).toBeLessThan(slowTrip);
    expect(await width(ship)).toBeLessThan(slowShip);
    await page.getByTestId("speed-thumb").focus();
    await page.keyboard.press("End");
    await expect.poll(() => width(trip)).toBe(3);
    expect(await width(ship)).toBe(3);
  });

  test("see-contraction-why: one-sentence caption, three depths, no axe violations, numbers match the card", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, "?v=1&d=proxima&g=0.01");
    const caption =
      (await page.getByTestId("contraction-caption").textContent()) ?? "";
    expect(
      caption
        .trim()
        .split(/[.!?](\s|$)/)
        .filter((s) => s.trim()).length,
    ).toBe(1);
    const traveler =
      (await page.getByTestId("result-traveler").textContent()) ?? "";
    const trigger = page.getByTestId("contraction-why-button");
    await trigger.focus();
    await page.keyboard.press("Enter");
    const drawer = page.getByTestId("contraction-why-drawer");
    await expect(drawer).toBeVisible();
    await expect(page.getByTestId("contraction-why-simple")).toContainText(
      "0.60 light-years",
    );
    await expect(page.getByTestId("contraction-why-simple")).toContainText(
      traveler,
    );
    for (const tab of ["simple", "curious", "math"] as const) {
      await page.getByTestId(`contraction-why-tab-${tab}`).click();
      if (tab === "math")
        await expect(page.getByTestId("math-steps")).toHaveAttribute(
          "data-ready",
          "true",
        );
      const { violations } = await new AxeBuilder({ page })
        .include('[data-testid="contraction-why-drawer"]')
        .analyze();
      const bad = violations
        .filter((v) => v.impact === "serious" || v.impact === "critical")
        .map((v) => `${tab}: ${v.id}`);
      expect(bad).toEqual([]);
    }
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
    await expect(trigger).toBeFocused();
  });
});

test.describe("see it: colors", () => {
  /** RGB at the centre of the window canvas (the big star). */
  const centre = (page: Page) =>
    page.getByTestId("doppler-window").evaluate((c: HTMLCanvasElement) => {
      const d = c
        .getContext("2d")!
        .getImageData(c.width / 2, c.height / 2, 1, 1).data;
      return [d[0], d[1], d[2]];
    });

  test("see-doppler: 500 nm at rest, 289/866 nm at 50%, invisible drawn as outlines, look= round-trips", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, "?v=1&d=proxima&g=0.5&see=colors");
    await expect(page.getByTestId("see-tab-colors")).toHaveAttribute(
      "aria-selected",
      "true",
    );
    const ahead = page.getByTestId("doppler-ahead");
    const behind = page.getByTestId("doppler-behind");
    await expect(ahead).toHaveText(
      "Ahead: 289 nm, ultraviolet — its brightest light is invisible to your eyes",
    );
    await expect(behind).toHaveText(
      "Behind: 866 nm, infrared — its brightest light is invisible to your eyes",
    );
    await expect(page.getByTestId("doppler-marker-ahead")).toHaveAttribute(
      "data-off",
      "-1",
    );
    await expect(page.getByTestId("doppler-marker-behind")).toHaveAttribute(
      "data-off",
      "0",
    );
    // Invisible light gets no color: the star's centre is empty space (invariant).
    expect(await centre(page)).toEqual([5, 8, 22]);

    await page.getByTestId("doppler-look-back").click();
    await expect(page.getByTestId("doppler")).toHaveAttribute(
      "data-look",
      "back",
    );
    await expect
      .poll(() => new URL(page.url()).searchParams.get("look"))
      .toBe("back");
    await page.reload();
    await expect(page.getByTestId("space-trip")).toHaveAttribute(
      "data-loaded",
      "true",
    );
    await expect(page.getByTestId("doppler")).toHaveAttribute(
      "data-look",
      "back",
    );
    await expect(page.getByTestId("doppler-look-back")).toHaveAttribute(
      "data-state",
      "on",
    );

    await page.getByTestId("speed-thumb").focus();
    await page.keyboard.press("Home");
    await expect(ahead).toHaveText("Ahead: 500 nm, green");
    await expect(behind).toHaveText("Behind: 500 nm, green");
    const [r, g, b] = await centre(page);
    expect(g).toBeGreaterThan(Math.max(r!, b!));
    const x = async (id: string) =>
      Number(await page.getByTestId(id).getAttribute("data-x"));
    // At car speed the two shifts differ by a few parts in 10^7: same place on the bar.
    expect(
      Math.abs(
        (await x("doppler-marker-ahead")) - (await x("doppler-marker-behind")),
      ),
    ).toBeLessThan(0.01);

    await open(page, "?v=1&d=proxima&g=0.5&see=colors&look=sideways");
    await expect
      .poll(() => new URL(page.url()).searchParams.get("look"))
      .toBe("fwd");
  });

  test("see-doppler-why: one-sentence caption, three depths, no axe violations", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, "?v=1&d=proxima&g=0.5&see=colors");
    const caption =
      (await page.getByTestId("doppler-caption").textContent()) ?? "";
    expect(
      caption
        .trim()
        .split(/[.!?](\s|$)/)
        .filter((s) => s.trim()).length,
    ).toBe(1);
    const trigger = page.getByTestId("doppler-why-button");
    await trigger.focus();
    await page.keyboard.press("Enter");
    const drawer = page.getByTestId("doppler-why-drawer");
    await expect(drawer).toBeVisible();
    await expect(page.getByTestId("doppler-why-simple")).toContainText(
      "289 nm",
    );
    await expect(page.getByTestId("doppler-why-simple")).toContainText(
      "866 nm",
    );
    for (const tab of ["simple", "curious", "math"] as const) {
      await page.getByTestId(`doppler-why-tab-${tab}`).click();
      if (tab === "math")
        await expect(page.getByTestId("math-steps")).toHaveAttribute(
          "data-ready",
          "true",
        );
      const { violations } = await new AxeBuilder({ page })
        .include('[data-testid="doppler-why-drawer"]')
        .analyze();
      const bad = violations
        .filter((v) => v.impact === "serious" || v.impact === "critical")
        .map((v) => `${tab}: ${v.id}`);
      expect(bad).toEqual([]);
    }
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
    await expect(trigger).toBeFocused();
  });
});

test.describe("see it: stars", () => {
  const share = async (page: Page) => {
    const el = page.getByTestId("aberration");
    return (
      Number(await el.getAttribute("data-in-cone")) /
      Number(await el.getAttribute("data-total"))
    );
  };

  test("see-aberration: about 6.7% within 30° at rest, over 90% at 99%, readout follows the slider", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, "?v=1&d=proxima&g=0.5&see=stars");
    await expect(page.getByTestId("see-tab-stars")).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(page.getByTestId("aberration-view")).toHaveAttribute(
      "data-frames",
      "1",
    );
    const readout = page.getByTestId("aberration-readout");
    await page.getByTestId("speed-thumb").focus();
    await page.keyboard.press("Home");
    await expect.poll(() => share(page)).toBeLessThan(0.067 + 0.02);
    expect(await share(page)).toBeGreaterThan(0.067 - 0.02);
    const restText = await readout.textContent();
    expect(restText).toMatch(
      /^Stars within 30° of straight ahead: \d+ of 1,500 \(\d+%\)$/,
    );
    await page.getByTestId("stop-ninety-nine").click();
    await expect.poll(() => share(page)).toBeGreaterThan(0.9);
    await expect(readout).not.toHaveText(restText ?? "");
    const count = await page
      .getByTestId("aberration")
      .getAttribute("data-in-cone");
    await expect(readout).toContainText(
      `${Number(count).toLocaleString("en")} of 1,500`,
    );
  });

  test("see-aberration-why: one-sentence caption, three depths, no axe violations", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, "?v=1&d=proxima&g=0.01&see=stars");
    const caption =
      (await page.getByTestId("aberration-caption").textContent()) ?? "";
    expect(
      caption
        .trim()
        .split(/[.!?](\s|$)/)
        .filter((s) => s.trim()).length,
    ).toBe(1);
    const count = Number(
      await page.getByTestId("aberration").getAttribute("data-in-cone"),
    );
    const trigger = page.getByTestId("aberration-why-button");
    await trigger.focus();
    await page.keyboard.press("Enter");
    const drawer = page.getByTestId("aberration-why-drawer");
    await expect(drawer).toBeVisible();
    await expect(page.getByTestId("aberration-why-simple")).toContainText(
      `${count.toLocaleString("en")} of 1,500`,
    );
    for (const tab of ["simple", "curious", "math"] as const) {
      await page.getByTestId(`aberration-why-tab-${tab}`).click();
      if (tab === "math")
        await expect(page.getByTestId("math-steps")).toHaveAttribute(
          "data-ready",
          "true",
        );
      const { violations } = await new AxeBuilder({ page })
        .include('[data-testid="aberration-why-drawer"]')
        .analyze();
      const bad = violations
        .filter((v) => v.impact === "serious" || v.impact === "critical")
        .map((v) => `${tab}: ${v.id}`);
      expect(bad).toEqual([]);
    }
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
    await expect(trigger).toBeFocused();
  });
});

test.describe("see it: spacetime diagram", () => {
  const points = async (page: Page) =>
    ((await page
      .getByTestId("diagram-traveler-line")
      .getAttribute("points")) ?? "")
      .trim()
      .split(/\s+/).length;

  test("see-diagram: both worldlines and the light cone; end labels match the card at Proxima 99% round trip; one way shows one leg", async ({
    page,
  }) => {
    await open(page, "?v=1&d=proxima&g=0.01&rt=1&ta=20&wa=20&see=diagram");
    await expect(page.getByTestId("see-tab-diagram")).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(page.getByTestId("see-tab-diagram")).toContainText("Curious");
    await expect(page.getByTestId("diagram-svg")).toBeVisible();
    // The Earth worldline is vertical (zero-width box), so check it is drawn, not "visible".
    for (const id of [
      "diagram-earth-line",
      "diagram-traveler-line",
      "diagram-cone",
    ])
      await expect(page.getByTestId(id)).toHaveAttribute("points", /\d/);
    const earth = (await page.getByTestId("result-earth").textContent()) ?? "";
    const traveler =
      (await page.getByTestId("result-traveler").textContent()) ?? "";
    expect(earth).toBe("8.57 years");
    expect(traveler).toBe("1.21 years");
    await expect(page.getByTestId("diagram-earth-label")).toHaveText(
      `Earth: ${earth}`,
    );
    await expect(page.getByTestId("diagram-traveler-label")).toHaveText(
      `Traveler: ${traveler}`,
    );
    expect(await points(page)).toBe(3);
    const diagram = page.getByTestId("diagram");
    await expect(diagram).toHaveAttribute("data-earth-ticks", "8");
    await expect(diagram).toHaveAttribute("data-traveler-ticks", "1");
    await expect(page.getByTestId("diagram-one-way")).toHaveCount(0);

    await page.getByTestId("trip-one-way").click();
    await expect(page.getByTestId("diagram-one-way")).toBeVisible();
    await expect.poll(() => points(page)).toBe(2);
    await expect(page.getByTestId("diagram-earth-label")).toHaveText(
      `Earth: ${(await page.getByTestId("result-earth").textContent()) ?? ""}`,
    );
    await expect(page).toHaveURL(/see=diagram/);
  });

  test("see-diagram-why: one-sentence caption, three depths, no axe violations", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, "?v=1&d=proxima&g=0.01&rt=1&ta=20&wa=20&see=diagram");
    const caption =
      (await page.getByTestId("diagram-caption").textContent()) ?? "";
    expect(
      caption
        .trim()
        .split(/[.!?](\s|$)/)
        .filter((s) => s.trim()).length,
    ).toBe(1);
    const { violations: svgViolations } = await new AxeBuilder({ page })
      .include('[data-testid="diagram"]')
      .analyze();
    expect(
      svgViolations
        .filter((v) => v.impact === "serious" || v.impact === "critical")
        .map((v) => v.id),
    ).toEqual([]);
    const trigger = page.getByTestId("diagram-why-button");
    await trigger.focus();
    await page.keyboard.press("Enter");
    const drawer = page.getByTestId("diagram-why-drawer");
    await expect(drawer).toBeVisible();
    await expect(page.getByTestId("diagram-why-simple")).toContainText(
      "8.57 years",
    );
    await expect(page.getByTestId("diagram-why-simple")).toContainText(
      "1.21 years",
    );
    for (const tab of ["simple", "curious", "math"] as const) {
      await page.getByTestId(`diagram-why-tab-${tab}`).click();
      if (tab === "math")
        await expect(page.getByTestId("math-steps")).toHaveAttribute(
          "data-ready",
          "true",
        );
      const { violations } = await new AxeBuilder({ page })
        .include('[data-testid="diagram-why-drawer"]')
        .analyze();
      const bad = violations
        .filter((v) => v.impact === "serious" || v.impact === "critical")
        .map((v) => `${tab}: ${v.id}`);
      expect(bad).toEqual([]);
    }
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
    await expect(trigger).toBeFocused();
  });
});
