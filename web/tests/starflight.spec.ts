import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { recordAttribute } from "./fps";

const PAGE = "/lab/starflight/";
const EXPLORE = `${PAGE}?v=1&s=explore&a=1`;

async function open(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
  await expect(page.getByTestId("starflight")).toHaveAttribute(
    "data-loaded",
    "true",
  );
}
const cell = (page: Page, id: string) => page.getByTestId(`sf-${id}`);
const count = async (page: Page, id: string) =>
  Number((await cell(page, id).textContent())!.replace(/\D/g, ""));
const param = (page: Page, key: string) =>
  new URL(page.url()).searchParams.get(key);

/** Light in the stars' picture: all of it, and inside the middle third (Orion's figure hidden). */
async function picture(page: Page): Promise<{ all: number; middle: number }> {
  const box = (await page.getByTestId("lab-scene").boundingBox())!;
  const png = (await page.screenshot({ clip: box })).toString("base64");
  return page.evaluate(async (data) => {
    const img = new Image();
    img.src = `data:image/png;base64,${data}`;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.width;
    c.height = img.height;
    const ctx = c.getContext("2d")!;
    ctx.drawImage(img, 0, 0);
    const px = ctx.getImageData(0, 0, c.width, c.height).data;
    let all = 0;
    let middle = 0;
    for (let y = 0; y < c.height; y++)
      for (let x = 0; x < c.width; x++) {
        const i = 4 * (y * c.width + x);
        const light = px[i]! + px[i + 1]! + px[i + 2]!;
        all += light;
        if (
          Math.abs(x / c.width - 0.5) < 1 / 6 &&
          Math.abs(y / c.height - 0.5) < 1 / 6
        )
          middle += light;
      }
    const size = c.width * c.height;
    return { all: all / size, middle: middle / size };
  }, png);
}

test.describe("lab module 6: starflight", () => {
  test("starflight-scene: prediction at 90%, stars bunch ahead, each effect alone, view direction, Orion, both frames", async ({
    page,
  }) => {
    // web/scenarios/starflight-scene, web/scenarios/starflight-hidden
    test.setTimeout(60_000);
    await open(page, PAGE);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      "noindex",
    );
    const root = page.getByTestId("starflight");
    await expect(cell(page, "speed")).toBeDisabled();
    await expect(root).toHaveAttribute("data-frame", "0");
    const atRest = await count(page, "stars-ahead");
    await expect(page.getByTestId("lab-question")).toContainText("90% of c");
    await page.getByTestId("lab-predict").click();
    await page.getByTestId("lab-option-2").check();
    await page.getByTestId("lab-reveal").click();
    await expect(page.getByTestId("lab-verdict")).toHaveAttribute(
      "data-correct",
      "false",
    );
    await expect(page.getByTestId("lab-verdict")).toContainText("windshield");
    // The reveal flies from the ship.
    await expect(root).toHaveAttribute("data-frame", "1");
    await expect
      .poll(() => count(page, "stars-ahead"))
      .toBeGreaterThan(5 * atRest);
    await page.getByTestId("lab-explore").click();
    await expect(cell(page, "doppler-ahead")).toHaveText("4.36");
    await expect(cell(page, "peak-ahead")).toHaveText("115 nm, ultraviolet");
    await expect(cell(page, "peak-behind")).toHaveText("2,179 nm, infrared");
    await expect(cell(page, "brightness-ahead")).toHaveText("361×");

    await page.getByTestId("lab-restart").click();
    for (const [effect, row, still] of [
      ["ab", "stars-ahead", atRest.toLocaleString("en")],
      ["dp", "peak-ahead", "500 nm, green"],
      ["ab", "brightness-ahead", "19×"],
      ["bm", "brightness-ahead", "19×"],
    ] as const) {
      const on = await cell(page, row).textContent();
      await cell(page, `effect-${effect}`).click();
      await expect(cell(page, `effect-${effect}`)).toHaveAttribute(
        "aria-pressed",
        "false",
      );
      await expect(cell(page, row)).toHaveText(still);
      await cell(page, `effect-${effect}`).click();
      await expect(cell(page, row)).toHaveText(on!);
    }

    // Orion: against its outline at rest, only when the two differ.
    await expect(cell(page, "orion-rest")).toHaveCount(1);
    await cell(page, "speed-stop-0").click();
    await expect(cell(page, "orion-rest")).toHaveCount(0);
    await expect(cell(page, "doppler-ahead")).toHaveText("1");
    await cell(page, "speed-stop-999").click();
    await expect(cell(page, "speed-value")).toHaveText("99.9% of c");
    await expect(cell(page, "peak-ahead")).toContainText("nm, ultraviolet");
    await cell(page, "known").uncheck();
    await expect(cell(page, "orion")).toHaveCount(0);

    // Looking back: the circle behind replaces the one ahead.
    await expect(cell(page, "ring-ahead")).toHaveCount(1);
    await cell(page, "look-stop-180").click();
    await expect(cell(page, "ring-ahead")).toHaveCount(0);
    await expect(cell(page, "ring-behind")).toHaveCount(1);
    await expect(page.getByTestId("lab-description")).toContainText("Behind");

    // At rest among the stars every reading goes back, whatever the ship's speed.
    await page.getByTestId("lab-frame-0").click();
    await expect(cell(page, "stars-ahead")).toHaveText(
      atRest.toLocaleString("en"),
    );
    await expect(cell(page, "brightness-ahead")).toHaveText("1×");
  });

  test("starflight-flight: the clock moves the ship 5 years per second through the stars", async ({
    page,
  }) => {
    // web/scenarios/starflight-flight
    await open(page, `${EXPLORE}&f=1&t=12`);
    await expect(cell(page, "flown")).toHaveAttribute("data-ly", "54.00");
    await expect(cell(page, "flown")).toContainText("54 light-years (60 years");
    const end = await count(page, "stars-ahead");
    await page.getByTestId("lab-restart").click();
    await expect(cell(page, "flown")).toHaveAttribute("data-ly", "0.00");
    expect(await count(page, "stars-ahead")).not.toBe(end);
  });

  test("starflight-renderer: WebGL and Canvas 2D draw the same sky, and losing the GPU falls back", async ({
    page,
  }) => {
    // web/scenarios/starflight-renderer
    test.setTimeout(90_000);
    const root = page.getByTestId("starflight");
    for (const query of [
      "kn=0", // at rest
      "kn=0&f=1&t=6", // everything on, in flight
      "kn=0&f=1&dp=0", // position and brightness
      "kn=0&f=1&ab=0&bm=0", // color alone
      "kn=0&f=1&gp=0.5&lk=60",
    ]) {
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await open(page, `${EXPLORE}&${query}`);
      await expect(root).toHaveAttribute("data-renderer", "webgl");
      await expect(
        page.getByTestId("lab-scene").locator("canvas[data-engine]"),
      ).toBeVisible();
      await page.waitForTimeout(500);
      const gpu = await picture(page);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await open(page, `${EXPLORE}&${query}`);
      await expect(root).toHaveAttribute("data-renderer", "2d");
      const flat = await picture(page);
      console.log(query, JSON.stringify({ gpu, flat }));
      for (const part of ["all", "middle"] as const) {
        expect(gpu[part], `${query} ${part}`).toBeGreaterThan(0);
        expect(gpu[part] / flat[part], `${query} ${part}`).toBeGreaterThan(0.9);
        expect(gpu[part] / flat[part], `${query} ${part}`).toBeLessThan(1.1);
      }
    }

    await page.emulateMedia({ reducedMotion: "no-preference" });
    await open(page, EXPLORE);
    const canvas = page
      .getByTestId("lab-scene")
      .locator("canvas[data-engine]");
    await expect(canvas).toBeVisible();
    await canvas.evaluate((el: HTMLCanvasElement) =>
      el.getContext("webgl2")!.getExtension("WEBGL_lose_context")!.loseContext(),
    );
    await expect(root).toHaveAttribute("data-renderer", "2d");
    expect((await picture(page)).all).toBeGreaterThan(0);
  });

  test("starflight-renderer: slow frames draw fewer stars, and the readings keep them all", async ({
    page,
  }) => {
    // web/scenarios/starflight-renderer
    await open(page, `${EXPLORE}&f=1`);
    const root = page.getByTestId("starflight");
    await expect(root).toHaveAttribute("data-drawn", "8920");
    await page.evaluate(() => {
      const slow = () => {
        const end = performance.now() + 40;
        while (performance.now() < end);
        requestAnimationFrame(slow);
      };
      requestAnimationFrame(slow);
    });
    await page.getByTestId("lab-play").click();
    await expect
      .poll(async () => Number(await root.getAttribute("data-drawn")))
      .toBeLessThan(8920);
    expect(
      Number(await root.getAttribute("data-drawn")),
    ).toBeGreaterThanOrEqual(1500);
    await expect(page.getByTestId("lab-description")).toContainText("8,920");
  });

  test("starflight-renderer: Canvas 2D is redrawn at the new size when the screen widens", async ({
    page,
  }) => {
    // web/scenarios/starflight-renderer
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, EXPLORE);
    const canvas = page.getByTestId("lab-scene").locator("canvas");
    const sharp = () =>
      canvas.evaluate((el: HTMLCanvasElement) =>
        Math.round(el.width / Math.min(devicePixelRatio, 2) - el.clientWidth),
      );
    await expect.poll(sharp).toBe(0);
    const before = await canvas.evaluate((el) => el.clientWidth);
    await page.setViewportSize({ width: 740, height: 1000 });
    await expect
      .poll(() => canvas.evaluate((el) => el.clientWidth))
      .toBeGreaterThan(before);
    await expect.poll(sharp).toBe(0);
    expect((await picture(page)).all).toBeGreaterThan(0);
  });

  test("starflight-url: every state round-trips and a shared link reopens the same scene and step", async ({
    page,
  }) => {
    // web/scenarios/starflight-access
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await open(page, EXPLORE);
    await page.getByTestId("lab-frame-1").click();
    await cell(page, "speed-stop-500").click();
    await cell(page, "effect-dp").click();
    await cell(page, "look").fill("45");
    await cell(page, "known").uncheck();
    await page.getByTestId("lab-rate").selectOption("0.5");
    for (let i = 0; i < 3; i++)
      await page.getByTestId("lab-step-forward").click();
    await expect.poll(() => param(page, "t")).toBe("0.05");
    const url = new URL(page.url());
    expect(Object.fromEntries(url.searchParams)).toEqual({
      v: "1",
      s: "explore",
      a: "1",
      f: "1",
      r: "0.5",
      t: "0.05",
      gp: "0.5",
      dp: "0",
      lk: "45",
      kn: "0",
    });
    // Let the 1.2 s frame switch end before reading the table.
    await expect(cell(page, "brightness-ahead")).toHaveText("9×");
    const table = await cell(page, "readings").textContent();
    await open(page, url.pathname + url.search);
    await expect(cell(page, "speed-value")).toHaveText("50% of c");
    await expect(cell(page, "look-value")).toHaveText("45° to the right");
    await expect(cell(page, "readings")).toHaveText(table!);
    for (const [query, step] of [
      ["s=predict&a=0", "predict"],
      ["s=reveal&a=1&f=1", "reveal"],
      ["s=reveal", "predict"], // no answer: back to the prediction
    ]) {
      await open(page, `${PAGE}?v=1&${query}`);
      await expect(page.getByTestId("starflight")).toHaveAttribute(
        "data-step",
        step!,
      );
    }
    expect(errors).toEqual([]);
  });

  test("starflight-a11y: Why? three depths, text description, reduce-motion, axe and 360 px in en/pt/es, licence on the About page", async ({
    page,
  }) => {
    // web/scenarios/starflight-access, web/scenarios/starflight-catalogue, web/scenarios/starflight-hidden
    test.setTimeout(90_000);
    const bad = async (selector: string) =>
      (await new AxeBuilder({ page }).include(selector).analyze()).violations
        .filter((v) => ["serious", "critical"].includes(v.impact ?? ""))
        .map((v) => v.id);
    const width = () =>
      page.evaluate(() => document.documentElement.scrollWidth);
    for (const [prefix, curious, ring] of [
      ["", "X-rays", "straight ahead"],
      ["/pt", "raios X", "direção à frente"],
      ["/es", "rayos X", "dirección de avance"],
    ] as const) {
      await open(page, `${prefix}${EXPLORE}&f=1&gp=0.001`);
      const text = await page.getByTestId("lab-description").textContent();
      expect(text).toContain(ring);
      await expect(page.getByTestId("lab-scene")).toHaveAttribute(
        "aria-label",
        text!,
      );
      expect(await width(), prefix).toBeLessThanOrEqual(360);
      expect(await bad('[data-testid="starflight"]')).toEqual([]);
      await page.getByTestId("why-button").click();
      await expect(page.getByTestId("why-simple")).not.toBeEmpty();
      await page.getByTestId("why-tab-curious").click();
      await expect(page.getByTestId("why-curious")).toContainText(curious);
      await page.getByTestId("why-tab-math").click();
      await expect(page.getByTestId("math-steps")).toHaveAttribute(
        "data-ready",
        "true",
      );
      await expect(page.getByTestId("math-aberration")).toBeVisible();
      for (const id of ["doppler", "star", "sky"]) {
        await page.getByTestId("why-next-step").click();
        await expect(page.getByTestId(`math-${id}`)).toBeVisible();
      }
      await expect(page.locator(".katex-error")).toHaveCount(0);
      expect(await bad('[data-testid="why-drawer"]')).toEqual([]);

      // Hidden until delivery 3C: not on the trail.
      await page.goto(`${prefix}/lab/`);
      await expect(page.getByTestId("lab-trail-minkowski")).toHaveCount(1);
      await expect(page.getByTestId("lab-trail-starflight")).toHaveCount(0);

      await page.goto(`${prefix}/about/`);
      await expect(page.getByTestId("about-stars")).toHaveAttribute(
        "href",
        /HYG-Database/,
      );
      await expect(page.getByTestId("about-stars-licence")).toContainText(
        "CC BY-SA 4.0",
      );
      expect(await width(), prefix).toBeLessThanOrEqual(360);
    }

    // Reduce motion: play jumps to the last still, and so does the frame switch.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, EXPLORE);
    const flown = await recordAttribute(page, "sf-flown", "data-ly", () =>
      page.getByTestId("lab-play").click(),
    );
    expect(flown).toEqual(["0.00", "54.00"]);
    await page.getByTestId("lab-frame-1").click();
    await expect(cell(page, "brightness-ahead")).toHaveText("361×");
  });
});
