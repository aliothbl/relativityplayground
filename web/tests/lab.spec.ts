import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

const LOCALES = [
  ["", "Didactic Lab"],
  ["/pt", "Laboratório didático"],
  ["/es", "Laboratorio didáctico"],
] as const;

async function open(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
}

const num = async (page: Page, testId: string, attr: string) =>
  Number(await page.getByTestId(testId).getAttribute(attr));

test.describe("lab engine", () => {
  test("lab-engine: trail page in en/pt/es, predict → reveal → explore, frame switch, controls by keyboard and touch, URL, axe, 360 px", async ({
    page,
  }) => {
    test.setTimeout(90_000);
    for (const [prefix, title] of LOCALES) {
      await open(page, `${prefix}/lab/`);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
      // Public since delivery 3A: indexable.
      await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
      // Shipped modules are listed in trail order (modules 1–2 since SPEC lab-light-clock).
      await expect(
        page.getByTestId("lab-trail").locator("a").first(),
      ).toHaveAttribute("href", `${prefix}/lab/train-light/`);
      await expect(
        page.getByTestId("lab-trail").locator("a").nth(1),
      ).toHaveAttribute("href", `${prefix}/lab/light-clock/`);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(360);
      const { violations } = await new AxeBuilder({ page })
        .include('[data-testid="lab-demo"]')
        .analyze();
      expect(
        violations
          .filter((v) => ["serious", "critical"].includes(v.impact ?? ""))
          .map((v) => v.id),
      ).toEqual([]);
    }

    await open(page, "/lab/");
    // Explore controls are locked until the reveal.
    await expect(page.getByTestId("lab-frame-1")).toBeDisabled();
    await page.getByTestId("lab-predict").click();
    await expect(page.getByTestId("lab-reveal")).toBeDisabled();
    await page.getByTestId("lab-option-1").check();
    await page.getByTestId("lab-option-0").check(); // changing your mind is fine
    await page.getByTestId("lab-reveal").click();
    await expect(page.getByTestId("lab-verdict")).toHaveAttribute(
      "data-correct",
      "true",
    );
    // The reveal shows the train's point of view.
    await expect(page.getByTestId("lab-demo")).toHaveAttribute(
      "data-frame",
      "1",
    );
    await expect(page.getByTestId("lab-option-1")).toBeDisabled();
    await page.getByTestId("lab-explore").click();
    await expect(page.getByTestId("lab-flow")).toHaveAttribute(
      "data-step",
      "explore",
    );
    await expect(page.getByTestId("lab-frame-0")).toBeEnabled();

    // Keyboard: pause with Enter, step one frame, change the rate.
    const play = page.getByTestId("lab-play");
    await play.focus();
    if ((await play.getAttribute("data-playing")) === "true")
      await page.keyboard.press("Enter");
    await expect(play).toHaveAttribute("data-playing", "false");
    await page.getByTestId("lab-restart").focus();
    await page.keyboard.press("Enter");
    // Back at the start (t = 0) the platform is ahead of the train; one frame step moves it back
    // by v × 1/60 µs = 2.5 m at 0.5c (one animation second = one microsecond).
    await expect
      .poll(() => num(page, "lab-platform", "data-x0"))
      .toBeCloseTo(169.9, 0);
    await page.getByTestId("lab-step-forward").focus();
    await page.keyboard.press("Enter");
    await expect
      .poll(() => num(page, "lab-platform", "data-x0"))
      .toBeCloseTo(167.4, 0);
    await page.getByTestId("lab-rate").selectOption("0.25");

    // Touch: tap play, then pause.
    await play.tap();
    await expect(play).toHaveAttribute("data-playing", "true");
    await play.tap();
    await expect(play).toHaveAttribute("data-playing", "false");

    // Physics of the two views (beta 0.5, gamma 1.1547): in the train frame the train has its
    // rest length (200 m) centred at 0 and the platform (300 m) is contracted to 259.8 m.
    await page.getByTestId("lab-frame-1").click();
    await expect
      .poll(
        async () =>
          (await num(page, "lab-train", "data-x1")) -
          (await num(page, "lab-train", "data-x0")),
      )
      .toBeCloseTo(200, 0);
    await expect
      .poll(
        async () =>
          (await num(page, "lab-platform", "data-x1")) -
          (await num(page, "lab-platform", "data-x0")),
      )
      .toBeCloseTo(259.8, 0);
    await page.getByTestId("lab-frame-0").click();
    await expect
      .poll(
        async () =>
          (await num(page, "lab-train", "data-x1")) -
          (await num(page, "lab-train", "data-x0")),
      )
      .toBeCloseTo(173.2, 0);
    await expect(page.getByTestId("lab-description")).toContainText(
      "platform is still",
    );

    // The URL carries the scene; a shared link reopens it.
    const url = new URL(page.url());
    expect(url.searchParams.get("s")).toBe("explore");
    expect(url.searchParams.get("a")).toBe("0");
    expect(url.searchParams.get("r")).toBe("0.25");
    await open(page, url.pathname + url.search);
    await expect(page.getByTestId("lab-flow")).toHaveAttribute(
      "data-step",
      "explore",
    );
    await expect(page.getByTestId("lab-rate")).toHaveValue("0.25");
    await expect(page.getByTestId("lab-demo")).toHaveAttribute(
      "data-frame",
      "0",
    );
  });

  test("lab-engine why: three depths, the Math tab builds the formula step by step, no axe violations", async ({
    page,
  }) => {
    await open(page, "/pt/lab/?v=1&s=explore");
    await expect(page.getByTestId("lab-person-platform")).toBeVisible();
    await expect(page.getByTestId("lab-person-train")).toBeVisible();
    await expect(page.getByTestId("lab-radar")).toBeVisible();
    await page.getByTestId("why-button").click();
    await expect(page.getByTestId("why-simple")).toContainText(
      "ponto de vista",
    );
    await page.getByTestId("why-tab-curious").click();
    await expect(page.getByTestId("why-curious")).toContainText(
      "contração do comprimento",
    );
    await page.getByTestId("why-tab-math").click();
    await expect(page.getByTestId("math-steps")).toHaveAttribute(
      "data-ready",
      "true",
    );
    await expect(page.getByTestId("math-gamma")).toContainText("1,1547");
    await expect(page.getByTestId("math-transform")).toHaveCount(0);
    await page.getByTestId("why-next-step").click();
    await expect(page.getByTestId("math-transform")).toBeVisible();
    await page.getByTestId("why-next-step").click();
    await expect(page.getByTestId("math-platform")).toBeVisible();
    await expect(page.getByTestId("why-next-step")).toHaveCount(0);
    const { violations } = await new AxeBuilder({ page })
      .include('[data-testid="why-drawer"]')
      .analyze();
    expect(
      violations
        .filter((v) => ["serious", "critical"].includes(v.impact ?? ""))
        .map((v) => v.id),
    ).toEqual([]);
    await page.getByTestId("why-replay-steps").click();
    await expect(page.getByTestId("math-transform")).toHaveCount(0);
  });

  test("lab-engine reduced-motion: play shows the last key frame instead of animating", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, "/lab/?v=1&s=explore");
    await page.getByTestId("lab-play").click();
    await expect(page.getByTestId("lab-play")).toHaveAttribute(
      "data-playing",
      "false",
    );
    // At the end of the scene the train has passed: its back is right of the platform's centre.
    await expect
      .poll(() => num(page, "lab-train", "data-x0"))
      .toBeGreaterThan(0);
  });
});

test.describe("lab module 1: train and light", () => {
  test("train-light-scene: prediction at 80%, light is always c, 0.8 ⊕ 0.5 = 92.9%, bullet train ≈ Newton, both frames", async ({
    page,
  }) => {
    test.setTimeout(60_000);
    await open(page, "/lab/train-light/");
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
    // Locked until the reveal; the question's train runs at 80% and the light reading is hidden.
    await expect(page.getByTestId("tl-tv")).toBeDisabled();
    await expect(page.getByTestId("tl-light-measured")).toHaveText("?");
    await page.getByTestId("lab-predict").click();
    await expect(page.getByTestId("lab-option-0")).toBeVisible();
    await expect(page.getByTestId("lab-flow")).toContainText("180% of c");
    await page.getByTestId("lab-option-0").check(); // Newton's answer
    await page.getByTestId("lab-reveal").click();
    await expect(page.getByTestId("lab-verdict")).toHaveAttribute(
      "data-correct",
      "false",
    );
    await expect(page.getByTestId("lab-verdict")).toContainText("Newton");
    await expect(page.getByTestId("tl-light-measured")).toHaveText("100% of c");
    await expect(page.getByTestId("tl-newton-light")).toHaveText("180% of c");
    await page.getByTestId("lab-explore").click();

    // Ball 50% on a train at 80%: Newton 130%, measured 92.9%.
    await expect(page.getByTestId("tl-newton-ball")).toHaveText("130% of c");
    await expect(page.getByTestId("tl-ball-measured")).toHaveText("92.9% of c");
    // The light stays c at every stop.
    for (const id of ["bullet", "10", "50", "99"]) {
      await page.getByTestId(`tl-tv-stop-${id}`).click();
      await expect(page.getByTestId("tl-light-measured")).toHaveText(
        "100% of c",
      );
    }
    // Bullet train 300 km/h + thrown ball 100 km/h: 400 km/h, as Newton says.
    await page.getByTestId("tl-tv-stop-bullet").click();
    await page.getByTestId("tl-bv-stop-throw").click();
    await expect(page.getByTestId("tl-ball-measured")).toHaveText("400 km/h");
    await expect(page.getByTestId("tl-newton-ball")).toHaveText("400 km/h");
    // The chart's real curve never passes c.
    await page.getByTestId("tl-bv-stop-90").click();
    await page.getByTestId("tl-tv-stop-99").click();
    await expect(page.getByTestId("tl-ball-measured")).toHaveText("99.9% of c");

    // Frames: from the train the train has its rest length (200 m) and the ball moves at 90%.
    await page.getByTestId("tl-tv-stop-80").click();
    await page.getByTestId("lab-restart").click();
    await page.getByTestId("lab-frame-1").click();
    await expect(page.getByTestId("train-light")).toHaveAttribute(
      "data-frame",
      "1",
    );
    await expect
      .poll(async () => {
        const g = page.getByTestId("lab-train");
        return (
          Number(await g.getAttribute("data-x1")) -
          Number(await g.getAttribute("data-x0"))
        );
      })
      .toBeCloseTo(200, 0);
    await expect(page.getByTestId("lab-description")).toContainText(
      "the train is still",
    );
    await page.getByTestId("lab-frame-0").click();
    await expect
      .poll(async () => {
        const g = page.getByTestId("lab-train");
        return (
          Number(await g.getAttribute("data-x1")) -
          Number(await g.getAttribute("data-x0"))
        );
      })
      .toBeCloseTo(120, 0);
  });

  test("train-light-url: every state round-trips and a shared link reopens the same scene and step", async ({
    page,
  }) => {
    await open(page, "/lab/train-light/");
    await page.getByTestId("lab-predict").click();
    await page.getByTestId("lab-option-1").check();
    await page.getByTestId("lab-reveal").click();
    await page.getByTestId("lab-explore").click();
    await page.getByTestId("tl-tv-stop-50").click();
    await page.getByTestId("tl-bv-stop-90").click();
    await page.getByTestId("lab-frame-1").click();
    await page.getByTestId("lab-rate").selectOption("0.5");
    await page.getByTestId("lab-restart").click();
    for (let i = 0; i < 3; i++)
      await page.getByTestId("lab-step-forward").click(); // paused at t = 3/60 s
    await expect
      .poll(() => new URL(page.url()).searchParams.get("t"))
      .toBe("0.05");
    const url = new URL(page.url());
    expect(Object.fromEntries(url.searchParams)).toMatchObject({
      v: "1",
      s: "explore",
      a: "1",
      f: "1",
      r: "0.5",
      tv: "0.5",
      bv: "0.9",
    });
    const x = await page.getByTestId("tl-ball").getAttribute("data-x");
    await open(page, url.pathname + url.search);
    await expect(page.getByTestId("train-light")).toHaveAttribute(
      "data-step",
      "explore",
    );
    await expect(page.getByTestId("train-light")).toHaveAttribute(
      "data-frame",
      "1",
    );
    await expect(page.getByTestId("lab-rate")).toHaveValue("0.5");
    await expect(page.getByTestId("tl-tv-value")).toHaveText("50% of c");
    await expect(page.getByTestId("tl-bv-value")).toHaveText("90% of c");
    await expect(page.getByTestId("tl-ball-measured")).toHaveText("96.6% of c");
    // Same paused instant (within the 600 ms frame-switch blend that may still run).
    await expect
      .poll(async () =>
        Number(await page.getByTestId("tl-ball").getAttribute("data-x")),
      )
      .toBeCloseTo(Number(x), 0);
    // A reveal link keeps the answer; one without an answer reopens at the prediction.
    await open(page, "/lab/train-light/?v=1&s=reveal&a=2");
    await expect(page.getByTestId("lab-verdict")).toHaveAttribute(
      "data-correct",
      "false",
    );
    await open(page, "/lab/train-light/?v=1&s=reveal");
    await expect(page.getByTestId("train-light")).toHaveAttribute(
      "data-step",
      "predict",
    );
  });

  test("train-light-a11y: Why? three depths with step-by-step math, text description, reduce-motion, axe and 360 px in en/pt/es", async ({
    page,
  }) => {
    test.setTimeout(90_000);
    for (const [prefix, curious, measured] of [
      ["", "Michelson", "92.9% of c"],
      ["/pt", "Michelson", "92,9% de c"],
      ["/es", "Michelson", "92,9 % de c"],
    ] as const) {
      await open(page, `${prefix}/lab/train-light/?v=1&s=explore&a=1`);
      await expect(page.getByTestId("tl-ball-measured")).toHaveText(measured);
      await expect(page.getByTestId("lab-scene")).toHaveAttribute(
        "aria-label",
        /.+/,
      );
      await expect(page.getByTestId("lab-description")).not.toBeEmpty();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        prefix,
      ).toBeLessThanOrEqual(360);
      const scan = await new AxeBuilder({ page })
        .include('[data-testid="train-light"]')
        .analyze();
      expect(
        scan.violations
          .filter((v) => ["serious", "critical"].includes(v.impact ?? ""))
          .map((v) => v.id),
      ).toEqual([]);
      await page.getByTestId("why-button").click();
      await expect(page.getByTestId("why-simple")).not.toBeEmpty();
      await page.getByTestId("why-tab-curious").click();
      await expect(page.getByTestId("why-curious")).toContainText(curious);
      await page.getByTestId("why-tab-math").click();
      await expect(page.getByTestId("math-steps")).toHaveAttribute(
        "data-ready",
        "true",
      );
      await expect(page.getByTestId("math-newton")).toBeVisible();
      await page.getByTestId("why-next-step").click();
      await expect(page.getByTestId("math-relativity")).toBeVisible();
      await page.getByTestId("why-next-step").click();
      await expect(page.getByTestId("math-light")).toBeVisible();
      const drawer = await new AxeBuilder({ page })
        .include('[data-testid="why-drawer"]')
        .analyze();
      expect(
        drawer.violations
          .filter((v) => ["serious", "critical"].includes(v.impact ?? ""))
          .map((v) => v.id),
      ).toEqual([]);
      await page.keyboard.press("Escape");
    }
    // Reduce motion: play jumps to the last key frame (the light has left the view).
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, "/lab/train-light/?v=1&s=explore&a=1");
    await page.getByTestId("lab-play").click();
    await expect(page.getByTestId("lab-play")).toHaveAttribute(
      "data-playing",
      "false",
    );
    await expect
      .poll(async () =>
        Number(await page.getByTestId("lab-photon").getAttribute("data-x")),
      )
      .toBeGreaterThan(300);
  });
});

test.describe("lab module 2: light clock", () => {
  const ticks = async (page: Page) => [
    await page.getByTestId("lc-train-ticks").textContent(),
    await page.getByTestId("lc-platform-ticks").textContent(),
  ];

  test("light-clock-scene: prediction, 0.6c → γ 1.25 and 4 train ticks per 5, zigzag from the platform, straight from the train, mirror distance does not change the ratio", async ({
    page,
  }) => {
    test.setTimeout(60_000);
    await open(page, "/lab/light-clock/");
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
    // Locked until the reveal; the train clock's count and γ are hidden.
    await expect(page.getByTestId("lc-tv")).toBeDisabled();
    await expect(page.getByTestId("lc-train-ticks")).toHaveText("?");
    await expect(page.getByTestId("lc-gamma")).toContainText("?");
    await page.getByTestId("lab-predict").click();
    await page.getByTestId("lab-option-2").check(); // "both the same"
    await page.getByTestId("lab-reveal").click();
    await expect(page.getByTestId("lab-verdict")).toHaveAttribute(
      "data-correct",
      "false",
    );
    await expect(page.getByTestId("lab-verdict")).toContainText("zigzag");
    await page.getByTestId("lab-explore").click();
    await expect(page.getByTestId("lc-gamma")).toContainText("1.25");
    await expect(page.getByTestId("lc-bridge")).toHaveAttribute(
      "href",
      /\/space-trip\/\?v=1&d=proxima&g=0\.4&/,
    );

    // The end of the run, platform frame: 4 train ticks per 5, the triangle on the zigzag.
    await open(page, "/lab/light-clock/?v=1&s=explore&a=0&t=5.2");
    await expect.poll(() => ticks(page)).toEqual(["4", "5"]);
    await expect(page.getByTestId("lc-triangle")).toBeVisible();
    const trainX = async () => num(page, "lc-train-clock", "data-x");
    const platformX = async () => num(page, "lc-platform-clock", "data-x");
    // From the platform the train clock moves (zigzag) and the platform clock stays put.
    const p0 = await platformX();
    const t0 = await trainX();
    await page.getByTestId("lab-step-back").click();
    await expect.poll(trainX).toBeLessThan(t0);
    expect(await platformX()).toBeCloseTo(p0, 1);

    // From the train: its photon goes straight up and down, the platform clock is the slow one.
    await page.getByTestId("lab-restart").click();
    await page.getByTestId("lab-frame-1").click();
    await expect(page.getByTestId("lab-description")).toContainText(
      "straight up and down",
    );
    await expect(page.getByTestId("lc-triangle")).toHaveCount(0);
    await open(page, "/lab/light-clock/?v=1&s=explore&a=0&f=1&t=5.2");
    await expect.poll(() => ticks(page)).toEqual(["5", "4"]);
    const x0 = await trainX();
    await page.getByTestId("lab-step-back").click();
    await expect.poll(() => num(page, "lc-train-clock", "data-h")).not.toBe(0);
    expect(await trainX()).toBeCloseTo(x0, 1);

    // Mirror distance: ticks shorter, same ratio.
    await open(page, "/lab/light-clock/?v=1&s=explore&a=0&t=5.2");
    await page.getByTestId("lc-d-stop-15").click();
    await expect.poll(() => ticks(page)).toEqual(["8", "10"]);
    await expect(page.getByTestId("lc-gamma")).toContainText("1.25");
    // γ follows the speed: 86.6% → 2.
    await page.getByTestId("lc-tv-stop-87").click();
    await expect(page.getByTestId("lc-gamma")).toContainText("2");
    await expect.poll(() => ticks(page)).toEqual(["5", "10"]);
  });

  test("light-clock-url: every state round-trips and a shared link reopens the same scene and step", async ({
    page,
  }) => {
    await open(page, "/lab/light-clock/");
    await page.getByTestId("lab-predict").click();
    await page.getByTestId("lab-option-0").check();
    await page.getByTestId("lab-reveal").click();
    await page.getByTestId("lab-explore").click();
    await page.getByTestId("lc-tv-stop-99").click();
    await page.getByTestId("lc-d-stop-45").click();
    await page.getByTestId("lab-frame-1").click();
    await page.getByTestId("lab-rate").selectOption("0.25");
    await page.getByTestId("lab-restart").click();
    for (let i = 0; i < 3; i++)
      await page.getByTestId("lab-step-forward").click();
    await expect
      .poll(() => new URL(page.url()).searchParams.get("t"))
      .toBe("0.05");
    const url = new URL(page.url());
    expect(Object.fromEntries(url.searchParams)).toMatchObject({
      v: "1",
      s: "explore",
      a: "0",
      f: "1",
      r: "0.25",
      tv: "0.99",
      d: "45",
    });
    await open(page, url.pathname + url.search);
    await expect(page.getByTestId("light-clock")).toHaveAttribute(
      "data-step",
      "explore",
    );
    await expect(page.getByTestId("light-clock")).toHaveAttribute(
      "data-frame",
      "1",
    );
    await expect(page.getByTestId("lab-rate")).toHaveValue("0.25");
    await expect(page.getByTestId("lc-tv-value")).toHaveText("99% of c");
    await expect(page.getByTestId("lc-d-value")).toHaveText("45 m");
    await expect(page.getByTestId("lc-gamma")).toContainText("7.089");
    // Same paused instant: from the train the platform clock has slid back 0.99 · 3 m from its
    // start, which in this frame sits at −155 + 0.99 · 312 m.
    await expect
      .poll(() => num(page, "lc-platform-clock", "data-x"))
      .toBeCloseTo(-155 + 0.99 * 312 - 0.99 * 3, 0);
    // The bridge carries the same speed to Space Trip.
    await page.getByTestId("lc-bridge").click();
    await expect(page).toHaveURL(/\/space-trip\/\?.*g=0\.01/);
    // A reveal link keeps the answer; one without an answer reopens at the prediction.
    await open(page, "/lab/light-clock/?v=1&s=reveal&a=0");
    await expect(page.getByTestId("lab-verdict")).toHaveAttribute(
      "data-correct",
      "true",
    );
    await open(page, "/lab/light-clock/?v=1&s=reveal");
    await expect(page.getByTestId("light-clock")).toHaveAttribute(
      "data-step",
      "predict",
    );
  });

  test("light-clock-a11y: Why? three depths with step-by-step math, text description, reduce-motion, axe and 360 px in en/pt/es", async ({
    page,
  }) => {
    test.setTimeout(90_000);
    for (const [prefix, curious, gamma] of [
      ["", "muon", "1.25"],
      ["/pt", "múon", "1,25"],
      ["/es", "muon", "1,25"],
    ] as const) {
      await open(page, `${prefix}/lab/light-clock/?v=1&s=explore&a=0`);
      await expect(page.getByTestId("lc-gamma")).toContainText(gamma);
      await expect(page.getByTestId("lab-scene")).toHaveAttribute(
        "aria-label",
        /.+/,
      );
      await expect(page.getByTestId("lab-description")).not.toBeEmpty();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        prefix,
      ).toBeLessThanOrEqual(360);
      const scan = await new AxeBuilder({ page })
        .include('[data-testid="light-clock"]')
        .analyze();
      expect(
        scan.violations
          .filter((v) => ["serious", "critical"].includes(v.impact ?? ""))
          .map((v) => v.id),
      ).toEqual([]);
      await page.getByTestId("why-button").click();
      await expect(page.getByTestId("why-simple")).not.toBeEmpty();
      await page.getByTestId("why-tab-curious").click();
      await expect(page.getByTestId("why-curious")).toContainText(
        new RegExp(curious, "i"),
      );
      await page.getByTestId("why-tab-math").click();
      await expect(page.getByTestId("math-steps")).toHaveAttribute(
        "data-ready",
        "true",
      );
      await expect(page.getByTestId("math-pythagoras")).toBeVisible();
      await page.getByTestId("why-next-step").click();
      await expect(page.getByTestId("math-solve")).toBeVisible();
      await page.getByTestId("why-next-step").click();
      await expect(page.getByTestId("math-numbers")).toBeVisible();
      const drawer = await new AxeBuilder({ page })
        .include('[data-testid="why-drawer"]')
        .analyze();
      expect(
        drawer.violations
          .filter((v) => ["serious", "critical"].includes(v.impact ?? ""))
          .map((v) => v.id),
      ).toEqual([]);
      await page.keyboard.press("Escape");
    }
    // Reduce motion: play jumps to the last key frame — the full count, 4 train ticks per 5.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, "/lab/light-clock/?v=1&s=explore&a=0");
    await page.getByTestId("lab-play").click();
    await expect(page.getByTestId("lab-play")).toHaveAttribute(
      "data-playing",
      "false",
    );
    await expect.poll(() => ticks(page)).toEqual(["4", "5"]);
  });
});

test.describe("lab delivery 3A: reduced motion", () => {
  test("3A reduced-motion: both modules show the last key frame on play instead of animating", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    // Module 1: the light has left the view.
    await open(page, "/lab/train-light/?v=1&s=explore&a=1");
    await page.getByTestId("lab-play").click();
    await expect(page.getByTestId("lab-play")).toHaveAttribute(
      "data-playing",
      "false",
    );
    await expect
      .poll(() => num(page, "lab-photon", "data-x"))
      .toBeGreaterThan(300);
    // Module 2: the full count at once, 4 train ticks per 5, and the triangle is drawn.
    await open(page, "/lab/light-clock/?v=1&s=explore&a=0");
    await page.getByTestId("lab-play").click();
    await expect(page.getByTestId("lab-play")).toHaveAttribute(
      "data-playing",
      "false",
    );
    await expect(page.getByTestId("lc-train-ticks")).toHaveText("4");
    await expect(page.getByTestId("lc-platform-ticks")).toHaveText("5");
    await expect(page.getByTestId("lc-triangle")).toBeVisible();
    // The frame switch jumps too (no blend frames).
    await page.getByTestId("lab-frame-1").click();
    await expect(page.getByTestId("lc-train-ticks")).toHaveText("5");
  });
});

test.describe("lab delivery 3A: public", () => {
  test("3A-public: the home page links to the lab in en/pt/es and both modules are indexable with hreflang", async ({
    page,
  }) => {
    for (const [prefix] of LOCALES) {
      await open(page, `${prefix}/`);
      await page.getByTestId("home-lab-link").click();
      await expect(page).toHaveURL(new RegExp(`${prefix}/lab/$`));
      for (const mod of ["train-light", "light-clock"]) {
        await open(page, `${prefix}/lab/${mod}/`);
        await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
        await expect(
          page.locator('link[rel="alternate"][hreflang="es"]'),
        ).toHaveAttribute("href", new RegExp(`/es/lab/${mod}/$`));
      }
    }
  });

  test("3A-url-hydration: shared links open each module's scene without a hydration error", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await open(page, "/lab/train-light/?v=1&s=explore&a=1&tv=0.5");
    await expect(page.getByTestId("tl-tv-value")).toHaveText("50% of c");
    await open(page, "/lab/light-clock/?v=1&s=explore&a=0&f=1&t=5.2");
    await expect(page.getByTestId("lc-train-ticks")).toHaveText("5");
    await open(page, "/lab/?v=1&s=explore&a=1&f=1");
    await expect(page.getByTestId("lab-demo")).toHaveAttribute(
      "data-frame",
      "1",
    );
    expect(errors).toEqual([]);
  });
});

test.describe("lab delivery 3A: review fixes", () => {
  test("3A dark-select: in the dark theme every select's options are light text on the dark page color", async ({
    page,
  }) => {
    await page.addInitScript(() => localStorage.setItem("theme", "dark"));
    await open(page, "/lab/light-clock/?v=1&s=explore&a=0");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    for (const id of ["lab-rate", "language-select"]) {
      const [color, background] = await page
        .getByTestId(id)
        .locator("option")
        .first()
        .evaluate((o) => {
          const s = getComputedStyle(o);
          return [s.color, s.backgroundColor];
        });
      expect(color, id).toBe("rgb(248, 250, 252)");
      expect(background, id).toBe("rgb(15, 23, 42)");
    }
  });
});

test.describe("lab module 3: simultaneity", () => {
  const seen = async (page: Page) =>
    Object.fromEntries(
      await page
        .locator('[data-testid^="sim-"][data-seen]')
        .evaluateAll((els) =>
          els.map((e) => [
            (e.getAttribute("data-testid") ?? "").slice(4),
            e.getAttribute("data-seen") === "true",
          ]),
        ),
    );

  test("simultaneity-scene: prediction, platform sees both flashes together, train person sees the front first, front strike 0.667 µs earlier on the train", async ({
    page,
  }) => {
    test.setTimeout(60_000);
    // Hidden until delivery 3B: noindex and not on the public trail.
    await open(page, "/lab/");
    await expect(
      page.getByTestId("lab-trail").locator('a[href$="/lab/simultaneity/"]'),
    ).toHaveCount(0);
    await open(page, "/lab/simultaneity/");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      "noindex",
    );
    await expect(page.getByTestId("sim-tv")).toBeDisabled();
    await expect(page.getByTestId("sim-timeline")).toHaveCount(0);
    await page.getByTestId("lab-predict").click();
    await page.getByTestId("lab-option-2").check(); // "both"
    await page.getByTestId("lab-reveal").click();
    await expect(page.getByTestId("lab-verdict")).toHaveAttribute(
      "data-correct",
      "false",
    );
    await expect(page.getByTestId("lab-verdict")).toContainText("front flash");
    await page.getByTestId("lab-explore").click();
    await expect(page.getByTestId("sim-dt-platform")).toHaveText(
      "at the same moment",
    );
    await expect(page.getByTestId("sim-dt-train")).toHaveText(
      "front 0.667 µs earlier",
    );

    // Platform frame: the train person meets the front flash first...
    await open(page, "/lab/simultaneity/?v=1&s=explore&a=0&t=3.2");
    await expect
      .poll(() => seen(page))
      .toEqual({
        "platform-front": false,
        "platform-back": false,
        "train-front": true,
        "train-back": false,
      });
    // ...and both flashes reach the platform person together.
    await open(page, "/lab/simultaneity/?v=1&s=explore&a=0&t=4");
    await expect
      .poll(() => seen(page))
      .toEqual({
        "platform-front": true,
        "platform-back": true,
        "train-front": true,
        "train-back": false,
      });
    // On the platform both strikes leave their marks at once.
    for (const t of ["0.5", "1.6", "2"]) {
      await open(page, `/lab/simultaneity/?v=1&s=explore&a=0&t=${t}`);
      expect(await page.locator('[data-testid^="sim-mark-"]').count()).not.toBe(
        1,
      );
    }

    // Train frame: the front strike happens first (its mark exists, the back one does not yet).
    await open(page, "/lab/simultaneity/?v=1&s=explore&a=0&f=1&t=1.5");
    await expect(page.getByTestId("sim-mark-front")).toHaveCount(1);
    await expect(page.getByTestId("sim-mark-back")).toHaveCount(0);
    await expect(page.getByTestId("lab-description")).toContainText(
      "really happens 0.667 µs before",
    );
    // The train keeps its rest length there, and the train person stays in the middle.
    const train = page.getByTestId("lab-train");
    expect(
      Number(await train.getAttribute("data-x1")) -
        Number(await train.getAttribute("data-x0")),
    ).toBeCloseTo(400, 0);
    expect(await num(page, "lab-person-train", "data-x")).toBeCloseTo(0, 0);

    // Train length: Δt scales with it (100 m → 0.167 µs).
    await page.getByTestId("sim-len-stop-100").click();
    await expect(page.getByTestId("sim-dt-train")).toHaveText(
      "front 0.167 µs earlier",
    );
  });

  test("simultaneity-url: every state round-trips and a shared link reopens the same scene and step", async ({
    page,
  }) => {
    await open(page, "/lab/simultaneity/");
    await page.getByTestId("lab-predict").click();
    await page.getByTestId("lab-option-0").check();
    await page.getByTestId("lab-reveal").click();
    await page.getByTestId("lab-explore").click();
    await page.getByTestId("sim-tv-stop-80").click();
    await page.getByTestId("sim-len-stop-200").click();
    await page.getByTestId("lab-frame-1").click();
    await page.getByTestId("lab-rate").selectOption("0.5");
    await page.getByTestId("lab-restart").click();
    for (let i = 0; i < 3; i++)
      await page.getByTestId("lab-step-forward").click();
    await expect
      .poll(() => new URL(page.url()).searchParams.get("t"))
      .toBe("0.05");
    const url = new URL(page.url());
    expect(Object.fromEntries(url.searchParams)).toMatchObject({
      v: "1",
      s: "explore",
      a: "0",
      f: "1",
      r: "0.5",
      tv: "0.8",
      len: "200",
    });
    await open(page, url.pathname + url.search);
    await expect(page.getByTestId("simultaneity")).toHaveAttribute(
      "data-step",
      "explore",
    );
    await expect(page.getByTestId("simultaneity")).toHaveAttribute(
      "data-frame",
      "1",
    );
    await expect(page.getByTestId("lab-rate")).toHaveValue("0.5");
    await expect(page.getByTestId("sim-tv-value")).toHaveText("80% of c");
    await expect(page.getByTestId("sim-len-value")).toHaveText("200 m");
    await expect(page.getByTestId("sim-dt-train")).toHaveText(
      "front 0.534 µs earlier",
    );
    // Same paused instant: nothing has struck yet in the train frame at t = 0.05.
    await expect(page.locator('[data-testid^="sim-mark-"]')).toHaveCount(0);
    await open(page, "/lab/simultaneity/?v=1&s=reveal&a=1");
    await expect(page.getByTestId("lab-verdict")).toHaveAttribute(
      "data-correct",
      "false",
    );
    await open(page, "/lab/simultaneity/?v=1&s=reveal");
    await expect(page.getByTestId("simultaneity")).toHaveAttribute(
      "data-step",
      "predict",
    );
  });

  test("simultaneity-a11y: Why? three depths with step-by-step math, text description, reduce-motion, axe and 360 px in en/pt/es", async ({
    page,
  }) => {
    test.setTimeout(90_000);
    for (const [prefix, curious, dt] of [
      ["", "twin", "0.667 µs"],
      ["/pt", "gêmeos", "0,667 µs"],
      ["/es", "gemelos", "0,667 µs"],
    ] as const) {
      await open(page, `${prefix}/lab/simultaneity/?v=1&s=explore&a=0`);
      await expect(page.getByTestId("sim-dt-train")).toContainText(dt);
      await expect(page.getByTestId("lab-scene")).toHaveAttribute(
        "aria-label",
        /.+/,
      );
      await expect(page.getByTestId("lab-description")).not.toBeEmpty();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        prefix,
      ).toBeLessThanOrEqual(360);
      const scan = await new AxeBuilder({ page })
        .include('[data-testid="simultaneity"]')
        .analyze();
      expect(
        scan.violations
          .filter((v) => ["serious", "critical"].includes(v.impact ?? ""))
          .map((v) => v.id),
      ).toEqual([]);
      await page.getByTestId("why-button").click();
      await expect(page.getByTestId("why-simple")).not.toBeEmpty();
      await page.getByTestId("why-tab-curious").click();
      await expect(page.getByTestId("why-curious")).toContainText(curious);
      await page.getByTestId("why-tab-math").click();
      await expect(page.getByTestId("math-steps")).toHaveAttribute(
        "data-ready",
        "true",
      );
      await expect(page.getByTestId("math-lorentz")).toBeVisible();
      await page.getByTestId("why-next-step").click();
      await expect(page.getByTestId("math-events")).toBeVisible();
      await page.getByTestId("why-next-step").click();
      await expect(page.getByTestId("math-offset")).toBeVisible();
      const drawer = await new AxeBuilder({ page })
        .include('[data-testid="why-drawer"]')
        .analyze();
      expect(
        drawer.violations
          .filter((v) => ["serious", "critical"].includes(v.impact ?? ""))
          .map((v) => v.id),
      ).toEqual([]);
      await page.keyboard.press("Escape");
    }
    // Reduce motion: play jumps to the last key frame — every flash has been seen.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, "/lab/simultaneity/?v=1&s=explore&a=0");
    await page.getByTestId("lab-play").click();
    await expect(page.getByTestId("lab-play")).toHaveAttribute(
      "data-playing",
      "false",
    );
    await expect
      .poll(() => seen(page))
      .toEqual({
        "platform-front": true,
        "platform-back": true,
        "train-front": true,
        "train-back": true,
      });
  });
});

test.describe("lab module 4: twins live", () => {
  const AXE_BAD = ["serious", "critical"];
  const URL0 = "/lab/twins-live/?v=1&s=explore&a=1";
  const counts = (page: Page) =>
    page
      .locator('[data-testid="tw-counts"] td[data-testid]')
      .allTextContents()
      .then((c) => c.map(Number));

  test("twins-live-scene: prediction, 10 vs 6 birthdays, signals 1 out + 9 back, now swings 1.8 → 8.2, three frames", async ({
    page,
  }) => {
    test.setTimeout(90_000);
    // Hidden until delivery 3B: noindex and not on the public trail.
    await open(page, "/lab/");
    await expect(
      page.getByTestId("lab-trail").locator('a[href$="/lab/twins-live/"]'),
    ).toHaveCount(0);
    await open(page, "/lab/twins-live/");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      "noindex",
    );
    // Nothing gives the answer away before the prediction.
    await expect(page.getByTestId("tw-sv")).toBeDisabled();
    await expect(page.getByTestId("tw-counts")).toHaveCount(0);
    await expect(page.getByTestId("tw-signals")).toHaveCount(0);
    await page.getByTestId("lab-predict").click();
    await page.getByTestId("lab-option-2").check(); // "it evens out"
    await page.getByTestId("lab-reveal").click();
    await expect(page.getByTestId("lab-verdict")).toHaveAttribute(
      "data-correct",
      "false",
    );
    await expect(page.getByTestId("lab-verdict")).toContainText(
      "changed frames",
    );
    await page.getByTestId("lab-explore").click();
    await expect(page.getByTestId("tw-legs")).toContainText(
      "1 on the way out, 9 on the way back",
    );
    await expect(page.getByTestId("tw-swing")).toContainText(
      "from year 1.8 to year 8.2",
    );

    // Table cells: birthdays (Earth, traveler), signals received (Earth, traveler).
    await page.getByTestId("tw-moment-before").click();
    await expect(page.getByTestId("tw-now")).toHaveAttribute(
      "data-year",
      "1.80",
    );
    await expect(page.getByTestId("tw-wedge")).toHaveCount(0);
    expect(await counts(page)).toEqual([5, 3, 1, 1]);
    const ship = await num(page, "tw-ship", "data-x");
    await page.getByTestId("tw-moment-after").click();
    await expect(page.getByTestId("tw-now")).toHaveAttribute(
      "data-year",
      "8.20",
    );
    await expect(page.getByTestId("tw-wedge")).toHaveCount(1);
    await expect(page.getByTestId("tw-ship")).toHaveAttribute(
      "data-heading",
      "-1",
    );
    expect(await num(page, "tw-ship", "data-x")).toBe(ship);
    expect(await counts(page)).toEqual([5, 3, 1, 1]);

    // From the outbound ship, only 1.8 years have passed on Earth at the turnaround.
    await page.getByTestId("lab-frame-1").click();
    await expect.poll(() => counts(page)).toEqual([1, 3, 0, 1]);
    // From the returning ship, 8.2 already have.
    await page.getByTestId("lab-frame-2").click();
    await expect.poll(() => counts(page)).toEqual([8, 3, 2, 1]);
    // At the reunion every point of view agrees.
    await page.getByTestId("tw-moment-reunion").click();
    for (const f of [0, 1, 2]) {
      await page.getByTestId(`lab-frame-${f}`).click();
      await expect.poll(() => counts(page)).toEqual([10, 6, 6, 10]);
      await expect(page.getByTestId("lab-description")).toContainText(
        /10 years.*6 years/,
      );
    }

    // The ship stands still on screen during its own leg.
    for (const [f, ts] of [
      [1, [1, 4]],
      [2, [8, 11]],
    ] as const) {
      const xs: number[] = [];
      for (const t of ts) {
        await open(page, `${URL0}&f=${f}&t=${t}`);
        await expect(page.getByTestId("twins-live")).toHaveAttribute(
          "data-frame",
          String(f),
        );
        xs.push(await num(page, "tw-ship", "data-x"));
      }
      expect(xs[0]).toBeCloseTo(xs[1] as number, 1);
    }
  });

  test("twins-live-url: every state round-trips and a shared link reopens the same scene and step", async ({
    page,
  }) => {
    await open(page, "/lab/twins-live/");
    await page.getByTestId("lab-predict").click();
    await page.getByTestId("lab-option-1").check();
    await page.getByTestId("lab-reveal").click();
    await expect(page.getByTestId("lab-verdict")).toHaveAttribute(
      "data-correct",
      "true",
    );
    await page.getByTestId("lab-explore").click();
    await page.getByTestId("tw-sv-stop-95").click();
    await page.getByTestId("tw-d-stop-6").click();
    await page.getByTestId("lab-frame-2").click();
    await page.getByTestId("lab-rate").selectOption("0.5");
    await page.getByTestId("tw-moment-after").click();
    await expect
      .poll(() => new URL(page.url()).searchParams.get("t"))
      .toBe("7");
    const url = new URL(page.url());
    expect(Object.fromEntries(url.searchParams)).toEqual({
      v: "1",
      s: "explore",
      a: "1",
      f: "2",
      r: "0.5",
      t: "7",
      d: "6",
      sv: "0.95",
    });
    const now = await page.getByTestId("tw-now").getAttribute("data-year");
    await open(page, url.pathname + url.search);
    const root = page.getByTestId("twins-live");
    await expect(root).toHaveAttribute("data-step", "explore");
    await expect(root).toHaveAttribute("data-frame", "2");
    await expect(page.getByTestId("lab-rate")).toHaveValue("0.5");
    await expect(page.getByTestId("tw-sv-value")).toHaveText("95% of c");
    await expect(page.getByTestId("tw-d-value")).toHaveText("6 light-years");
    await expect(page.getByTestId("tw-now")).toHaveAttribute(
      "data-year",
      now ?? "",
    );
    await open(page, "/lab/twins-live/?v=1&s=reveal&a=0");
    await expect(page.getByTestId("lab-verdict")).toHaveAttribute(
      "data-correct",
      "false",
    );
    await open(page, "/lab/twins-live/?v=1&s=reveal");
    await expect(root).toHaveAttribute("data-step", "predict");
  });

  test("twins-live-a11y: Why? three depths with step-by-step math, text description, reduce-motion, axe and 360 px in en/pt/es", async ({
    page,
  }) => {
    test.setTimeout(120_000);
    const bad = async (selector: string) =>
      (await new AxeBuilder({ page }).include(selector).analyze()).violations
        .filter((v) => AXE_BAD.includes(v.impact ?? ""))
        .map((v) => v.id);
    for (const [prefix, curious, swing] of [
      ["", "Doppler effect", "1.8"],
      ["/pt", "efeito Doppler", "1,8"],
      ["/es", "efecto Doppler", "1,8"],
    ] as const) {
      await open(page, `${prefix}${URL0}&t=12`);
      await expect(page.getByTestId("tw-swing")).toContainText(swing);
      for (const f of [0, 1, 2]) {
        await page.getByTestId(`lab-frame-${f}`).click();
        const text = await page.getByTestId("lab-description").textContent();
        expect(text).toBeTruthy();
        await expect(page.getByTestId("lab-scene")).toHaveAttribute(
          "aria-label",
          text ?? "",
        );
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
          prefix,
        ).toBeLessThanOrEqual(360);
      }
      expect(await bad('[data-testid="twins-live"]')).toEqual([]);
      await page.getByTestId("why-button").click();
      await expect(page.getByTestId("why-simple")).not.toBeEmpty();
      await page.getByTestId("why-tab-curious").click();
      await expect(page.getByTestId("why-curious")).toContainText(curious);
      await expect(page.getByTestId("why-curious")).toContainText(swing);
      await page.getByTestId("why-tab-math").click();
      await expect(page.getByTestId("math-steps")).toHaveAttribute(
        "data-ready",
        "true",
      );
      await expect(page.getByTestId("math-proper")).toBeVisible();
      for (const id of ["earth", "traveler", "now"]) {
        await page.getByTestId("why-next-step").click();
        await expect(page.getByTestId(`math-${id}`)).toBeVisible();
      }
      await expect(page.locator(".katex-error")).toHaveCount(0);
      expect(await bad('[data-testid="why-drawer"]')).toEqual([]);
      await page.keyboard.press("Escape");
    }
    // Reduce motion: play jumps to the reunion, and the key moments are still pictures.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, URL0);
    await page.getByTestId("lab-play").click();
    await expect(page.getByTestId("lab-play")).toHaveAttribute(
      "data-playing",
      "false",
    );
    await expect.poll(() => counts(page)).toEqual([10, 6, 6, 10]);
    await page.getByTestId("tw-moment-before").click();
    await expect(page.getByTestId("tw-now")).toHaveAttribute(
      "data-year",
      "1.80",
    );
  });
});
