import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { recordAttribute } from "./fps";

const PAGE = "/lab/general-relativity/";
const EXPLORE = `${PAGE}?v=1&s=explore&a=1`;

async function open(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
  await expect(page.getByTestId("general-relativity")).toHaveAttribute(
    "data-loaded",
    "true",
  );
}
const num = async (page: Page, testId: string, attr: string) =>
  Number(await page.getByTestId(testId).getAttribute(attr));

test.describe("lab module 7: general relativity", () => {
  test("general-relativity-scene: the beam bends in both cabins, straight from outside, acceleration and cabins", async ({
    page,
  }) => {
    // web/scenarios/general-relativity-elevator, web/scenarios/general-relativity-enlarged,
    // web/scenarios/general-relativity-hidden
    await open(page, PAGE);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      "noindex",
    );
    // The question shows one cabin and gives nothing away.
    await expect(page.getByTestId("gr-planet")).toHaveCount(1);
    await expect(page.getByTestId("gr-space")).toHaveCount(0);
    await expect(page.getByTestId("gr-planet-light")).toHaveCount(0);
    await expect(page.getByTestId("gr-readings")).toHaveCount(0);
    await expect(page.getByTestId("gr-sun-flow")).toHaveCount(0);
    await expect(page.getByTestId("gr-ac")).toBeDisabled();
    await page.getByTestId("lab-predict").click();
    await page.getByTestId("lab-option-0").check();
    await page.getByTestId("lab-reveal").click();
    await expect(page.getByTestId("lab-verdict")).toHaveAttribute(
      "data-correct",
      "false",
    );
    await expect(page.getByTestId("lab-verdict")).toContainText("floor rises");
    await page.getByTestId("lab-explore").click();

    // The same bend in both cabins, 0.49 × 10⁻¹⁵ m drawn as 0.49 m.
    for (const cabin of ["planet", "space"]) {
      await expect
        .poll(() => num(page, `gr-${cabin}-light`, "data-drop"))
        .toBeCloseTo(0.491, 3);
      expect(await num(page, `gr-${cabin}-cabin`, "data-lift")).toBe(0);
      await expect(page.getByTestId(`gr-drop-${cabin}`)).toHaveText("0.49");
      await expect(page.getByTestId(`gr-time-${cabin}`)).toHaveText("10 ns");
    }
    await expect(page.getByTestId("gr-enlarged")).toContainText(
      "a million billion times larger",
    );

    // Outside: straight light, rising cabins.
    await page.getByTestId("lab-frame-1").click();
    for (const cabin of ["planet", "space"]) {
      await expect
        .poll(() => num(page, `gr-${cabin}-cabin`, "data-lift"))
        .toBeCloseTo(0.491, 3);
      expect(await num(page, `gr-${cabin}-light`, "data-drop")).toBe(0);
    }
    await expect(page.getByTestId("lab-description")).toContainText(
      "goes straight",
    );

    // Less gravity, less bend; the place is named.
    await page.getByTestId("lab-frame-0").click();
    await page.getByTestId("gr-ac-stop-moon").click();
    await expect(page.getByTestId("gr-ac-value")).toHaveText("1.62 m/s²");
    await expect(page.getByTestId("gr-planet")).toContainText("Moon");
    await expect(page.getByTestId("gr-drop-space")).toHaveText("0.081");
    await page.getByTestId("gr-ac").fill("20");
    await expect(page.getByTestId("gr-planet")).toContainText("on a planet");
    await expect(page.getByTestId("gr-drop-space")).toHaveText("1");

    await page.getByTestId("gr-show-2").click();
    await expect(page.getByTestId("gr-planet")).toHaveCount(0);
    await expect(page.getByTestId("lab-description")).toContainText(
      "accelerating in space",
    );
    await page.getByTestId("gr-show-1").click();
    await expect(page.getByTestId("gr-space")).toHaveCount(0);
    await page.getByTestId("gr-ac-stop-moon").click();
    await expect(page.getByTestId("lab-description")).toContainText(
      "(at rest on the Moon)",
    );
  });

  test("general-relativity-stations: the Sun and GPS questions lead to the Fabric and the GPS story", async ({
    page,
  }) => {
    // web/scenarios/general-relativity-stations
    await open(page, `/es${EXPLORE}`);
    await expect(page.getByTestId("gr-sun-question")).toContainText("0,876");
    await expect(page.getByTestId("gr-link-grid")).toHaveCount(0);
    await expect(page.getByTestId("gr-sun-reveal")).toBeDisabled();
    await page.getByTestId("gr-sun-option-1").check();
    await page.getByTestId("gr-sun-reveal").click();
    await expect(page.getByTestId("gr-sun-verdict")).toHaveAttribute(
      "data-correct",
      "true",
    );
    await expect(page.getByTestId("gr-sun-answer")).toContainText(
      "1,75 segundos de arco",
    );
    // The two questions are independent of each other and of the elevator's.
    await expect(page.getByTestId("gr-gps-verdict")).toHaveCount(0);
    await page.getByTestId("gr-gps-option-0").check();
    await page.getByTestId("gr-gps-reveal").click();
    await expect(page.getByTestId("gr-gps-verdict")).toContainText(
      "38 microsegundos",
    );
    await expect(page.getByTestId("gr-gps-verdict")).toContainText("300 metros");
    await expect(page.getByTestId("gr-gps-answer")).toContainText(
      "11,5 kilómetros",
    );
    await expect
      .poll(() => new URL(page.url()).searchParams.get("gs"))
      .toBe("1");
    const url = new URL(page.url());
    await open(page, url.pathname + url.search);
    await expect(page.getByTestId("gr-sun-option-1")).toBeChecked();
    await expect(page.getByTestId("gr-gps-option-0")).toBeChecked();

    await page.getByTestId("gr-link-gps").click();
    await expect(page).toHaveURL(/\/es\/gravity-clocks\//);
    await expect(page.getByTestId("gps-error")).toContainText("11,5");
    await open(page, url.pathname + url.search);
    await page.getByTestId("gr-link-light").click();
    await expect(page).toHaveURL(/\/es\/spacetime-fabric\//);
    await expect(page.getByTestId("launch")).toContainText(
      "1,75 segundos de arco",
    );
    await open(page, url.pathname + url.search);
    await page.getByTestId("gr-link-orbit").click();
    await expect(page.getByTestId("launch-path")).toHaveCount(1);
  });

  test("general-relativity-url: every state round-trips and a shared link reopens the same scene and step", async ({
    page,
  }) => {
    // web/scenarios/general-relativity-access
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await open(page, EXPLORE);
    await page.getByTestId("gr-ac-stop-mars").click();
    await page.getByTestId("gr-show-2").click();
    await page.getByTestId("lab-frame-1").click();
    await page.getByTestId("lab-rate").selectOption("0.25");
    for (let i = 0; i < 3; i++)
      await page.getByTestId("lab-step-forward").click();
    await expect
      .poll(() => new URL(page.url()).searchParams.get("t"))
      .toBe("0.05");
    const url = new URL(page.url());
    expect(Object.fromEntries(url.searchParams)).toEqual({
      v: "1",
      s: "explore",
      a: "1",
      f: "1",
      r: "0.25",
      t: "0.05",
      ac: "3.71",
      pl: "2",
    });
    await open(page, url.pathname + url.search);
    await expect(page.getByTestId("gr-ac-value")).toHaveText("3.71 m/s²");
    await expect(page.getByTestId("gr-planet")).toHaveCount(0);
    await expect(page.getByTestId("general-relativity")).toHaveAttribute(
      "data-frame",
      "1",
    );
    expect(await num(page, "gr-space-light", "data-x")).toBeCloseTo(0.0375, 4);
    for (const [query, step] of [
      ["s=predict&a=0", "predict"],
      ["s=reveal&a=1", "reveal"],
      ["s=reveal", "predict"],
      ["s=explore&pl=0.6", "explore"], // edited by hand: still one button on
    ]) {
      await open(page, `${PAGE}?v=1&${query}`);
      await expect(page.getByTestId("general-relativity")).toHaveAttribute(
        "data-step",
        step!,
      );
    }
    await expect(page.getByTestId("gr-show-1")).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(errors).toEqual([]);
  });

  test("general-relativity-a11y: Why? three depths, text description, reduce-motion, axe and 360 px in en/pt/es", async ({
    page,
  }) => {
    // web/scenarios/general-relativity-access, web/scenarios/general-relativity-hidden
    test.setTimeout(90_000);
    const bad = async (selector: string) =>
      (await new AxeBuilder({ page }).include(selector).analyze()).violations
        .filter((v) => ["serious", "critical"].includes(v.impact ?? ""))
        .map((v) => v.id);
    for (const [prefix, curious] of [
      ["", "Sobral"],
      ["/pt", "Ceará"],
      ["/es", "Príncipe"],
    ] as const) {
      await open(page, `${prefix}${EXPLORE}&t=4&sa=1&ss=1&ga=3&gs=1`);
      for (const frame of [1, 0]) {
        await page.getByTestId(`lab-frame-${frame}`).click();
        for (const show of [1, 2, 0]) {
          await page.getByTestId(`gr-show-${show}`).click();
          const text = await page.getByTestId("lab-description").textContent();
          expect(text).toBeTruthy();
          await expect(page.getByTestId("lab-scene")).toHaveAttribute(
            "aria-label",
            text!,
          );
        }
      }
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        prefix,
      ).toBeLessThanOrEqual(360);
      expect(await bad('[data-testid="general-relativity"]')).toEqual([]);
      await page.getByTestId("why-button").click();
      await expect(page.getByTestId("why-simple")).not.toBeEmpty();
      await page.getByTestId("why-tab-curious").click();
      await expect(page.getByTestId("why-curious")).toContainText(curious);
      await page.getByTestId("why-tab-math").click();
      await expect(page.getByTestId("math-steps")).toHaveAttribute(
        "data-ready",
        "true",
      );
      await expect(page.getByTestId("math-time")).toBeVisible();
      for (const id of ["drop", "sun"]) {
        await page.getByTestId("why-next-step").click();
        await expect(page.getByTestId(`math-${id}`)).toBeVisible();
      }
      await expect(page.locator(".katex-error")).toHaveCount(0);
      expect(await bad('[data-testid="why-drawer"]')).toEqual([]);

      // Hidden until delivery 3C: not on the trail.
      await page.goto(`${prefix}/lab/`);
      await expect(page.getByTestId("lab-trail-minkowski")).toHaveCount(1);
      await expect(
        page.getByTestId("lab-trail-general-relativity"),
      ).toHaveCount(0);
    }

    // Reduce motion: play jumps to the last still.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, EXPLORE);
    const seen = await recordAttribute(page, "gr-planet-light", "data-x", () =>
      page.getByTestId("lab-play").click(),
    );
    expect(seen).toEqual(["0.0000", "3.0000"]);
  });
});
