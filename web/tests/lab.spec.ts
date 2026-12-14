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
      // Not public until delivery 3A: noindex, and no module listed yet.
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        "content",
        "noindex",
      );
      await expect(page.getByTestId("lab-trail-empty")).toBeVisible();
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
