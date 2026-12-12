import AxeBuilder from "@axe-core/playwright";
import { expect, type Locator, type Page, test } from "@playwright/test";

async function open(page: Page, query = "") {
  await page.goto(`/en/spacetime-fabric/${query}`);
  await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
  await expect(page.getByTestId("fabric")).toHaveAttribute("data-loaded", "true");
}

const param = (page: Page, name: string) => new URL(page.url()).searchParams.get(name);

async function hasWebGL(page: Page): Promise<boolean> {
  return page.evaluate(() => {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") ?? c.getContext("webgl"));
  });
}

/** Centre of an SVG element on screen. */
async function centre(locator: Locator): Promise<[number, number]> {
  const box = await locator.boundingBox();
  if (!box) throw new Error("no box");
  return [box.x + box.width / 2, box.y + box.height / 2];
}

async function drag(page: Page, from: [number, number], to: [number, number]) {
  await page.mouse.move(...from);
  await page.mouse.down();
  await page.mouse.move((from[0] + to[0]) / 2, (from[1] + to[1]) / 2, { steps: 4 });
  await page.mouse.move(...to, { steps: 4 });
  await page.mouse.up();
}

test.describe("fabric analogy", () => {
  test("analogy: up to 3 objects can be added, dragged and removed; wells overlap (SVG)", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, "?v=1&view=analogy");
    const map = page.getByTestId("analogy-map");
    await expect(map).toBeVisible();
    await expect(page.getByTestId("analogy-badge")).toBeVisible();
    await expect(page.locator('[data-testid^="analogy-object-"]')).toHaveCount(2);

    await page.getByTestId("analogy-add").click();
    await expect(page.locator('[data-testid^="analogy-object-"]')).toHaveCount(3);
    await expect(page.getByTestId("analogy-add")).toBeDisabled();
    await page.getByTestId("analogy-remove-2").click();
    await expect(page.locator('[data-testid^="analogy-object-"]')).toHaveCount(2);

    // Drag the light ball (2) onto the heavy one (1): the wells merge and the sheet gets deeper.
    const apart = Number(await map.getAttribute("data-max-depth"));
    const heavy = page.getByTestId("analogy-object-0");
    const light = page.getByTestId("analogy-object-1");
    const target = await centre(heavy.locator("circle"));
    await drag(page, await centre(light.locator("circle")), [target[0] + 8, target[1]]);
    await expect.poll(async () => Number(await light.getAttribute("data-x"))).toBeLessThan(-0.1);
    expect(
      Math.abs(Number(await light.getAttribute("data-x")) - Number(await heavy.getAttribute("data-x"))),
    ).toBeLessThan(0.15);
    await expect.poll(async () => Number(await map.getAttribute("data-max-depth"))).toBeGreaterThan(apart + 0.1);
    // The URL is written at most every 400 ms during a drag, then catches up.
    await expect.poll(() => param(page, "a")).toMatch(/^3,-0\.3,0;1,-/);
  });

  test("analogy: the badge never covers a ball, even at the top edge (SVG)", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, "?v=1&view=analogy&a=3,-0.9,-0.9;1,0.9,-0.9");
    await expect(page.getByTestId("analogy-badge")).toBeVisible();
    for (const i of [0, 1]) {
      const [x, y] = await centre(page.getByTestId(`analogy-object-${i}`).locator("circle"));
      const hit = await page.evaluate(
        ([px, py]) => document.elementFromPoint(px, py)?.closest("[data-testid]")?.getAttribute("data-testid"),
        [x, y] as const,
      );
      expect(hit).toBe(`analogy-object-${i}`);
    }
  });

  test("analogy: the keyboard moves an object and the weight changes its well", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, "?v=1&view=analogy");
    const light = page.getByTestId("analogy-object-1");
    await page.getByTestId("analogy-move-1").focus();
    for (let i = 0; i < 4; i++) await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("ArrowDown");
    await expect(light).toHaveAttribute("data-x", "0.25");
    await expect(light).toHaveAttribute("data-y", "0.2");
    const map = page.getByTestId("analogy-map");
    const before = await light.locator("circle").getAttribute("r");
    await page.getByTestId("analogy-weight-1-3").click();
    await expect(light.locator("circle")).not.toHaveAttribute("r", before ?? "");
    await expect.poll(() => param(page, "a")).toBe("3,-0.3,0;3,0.25,0.2");
    // Screen readers hear where the keyboard left the object.
    await expect(page.getByTestId("analogy-announce")).toHaveText(
      "Object 2 is 63% from the left and 60% from the top.",
    );
    await expect(map).toHaveAttribute("data-max-depth", /.+/);
  });

  test("analogy: in 3D a ball can be dragged across the sheet", async ({ page }) => {
    await open(page, "?v=1&view=analogy");
    test.skip(!(await hasWebGL(page)), "no WebGL in this browser");
    const scene = page.getByTestId("scene");
    await expect(scene).toHaveAttribute("data-mode", "analogy");
    await expect(scene).toHaveAttribute("data-ready", "true", { timeout: 15_000 });
    await expect(page.getByTestId("analogy-badge")).toBeVisible();
    await expect(scene).toHaveAttribute("data-handles", /;/);
    // Each ball carries its number from the object list.
    for (const i of [0, 1]) await expect(page.getByTestId(`scene-label-${i}`)).toHaveText(String(i + 1));
    const box = await scene.boundingBox();
    if (!box) throw new Error("no scene");
    const anchor = (await scene.getAttribute("data-anchor")) ?? "";
    expect(anchor).toMatch(/^\d+,\d+$/);
    const handles = ((await scene.getAttribute("data-handles")) ?? "").split(";").map((h) => h.split(",").map(Number));
    const [hx, hy] = handles[1] as [number, number];
    const [tx, ty] = handles[0] as [number, number];
    // Grab the light ball just below its top and pull it towards the heavy one.
    await drag(page, [box.x + hx, box.y + hy + 6], [box.x + (hx + tx) / 2, box.y + (hy + ty) / 2 + 6]);
    await expect.poll(() => param(page, "a")).not.toBeNull();
    const moved = (param(page, "a") ?? "").split(";")[1]?.split(",").map(Number) ?? [];
    expect(moved[1]).toBeLessThan(0.45);
    // Dragging a ball does not rotate the camera: a fixed world point stays where it was on screen.
    await expect(scene).toHaveAttribute("data-anchor", anchor);
  });

  test("view-toggle: switching views keeps both scenes and the URL restores the chosen view", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, "?v=1&o=neutron-star");
    await expect(page.getByTestId("fabric")).toHaveAttribute("data-view", "real");
    await expect(page.getByTestId("analogy-badge")).toHaveCount(0);
    await page.getByTestId("view-analogy").click();
    await expect(page.getByTestId("fabric")).toHaveAttribute("data-view", "analogy");
    await expect(page.getByTestId("analogy-badge")).toBeVisible();
    await expect(page.getByTestId("compress-thumb")).toHaveCount(0);
    await expect(page.getByTestId("probe-thumb")).toHaveCount(0);
    await expect.poll(() => param(page, "view")).toBe("analogy");

    await page.getByTestId("analogy-move-0").focus();
    await page.keyboard.press("ArrowUp");
    const a = "3,-0.3,-0.05;1,0.45,0.15";
    await expect.poll(() => param(page, "a")).toBe(a);

    // A shared link reopens the analogy with the same objects.
    await page.reload();
    await expect(page.getByTestId("fabric")).toHaveAttribute("data-loaded", "true");
    await expect(page.getByTestId("fabric")).toHaveAttribute("data-view", "analogy");
    await expect(page.getByTestId("analogy-object-0")).toHaveAttribute("data-y", "-0.05");

    // Back to the real shape: the neutron star is still there; the analogy objects stay in the URL.
    await page.getByTestId("view-real").click();
    await expect(page.getByTestId("fabric")).toHaveAttribute("data-view", "real");
    await expect(page.getByTestId("object-summary")).toContainText("1.4 Sun masses");
    await expect(page.getByTestId("analogy-badge")).toHaveCount(0);
    await expect.poll(() => param(page, "view")).toBeNull();
    expect(param(page, "a")).toBe(a);
  });

  test("view-toggle: in 3D the scene switches mode without reloading the chunk", async ({ page }) => {
    await open(page, "?v=1&o=sun");
    test.skip(!(await hasWebGL(page)), "no WebGL in this browser");
    const scene = page.getByTestId("scene");
    await expect(scene).toHaveAttribute("data-ready", "true", { timeout: 15_000 });
    await expect(scene).toHaveAttribute("data-mode", "real");
    await page.getByTestId("view-analogy").click();
    await expect(scene).toHaveAttribute("data-mode", "analogy");
    await expect(scene).toHaveAttribute("aria-label", /analogy/i);
    await expect(scene).toHaveAttribute("data-horizon", "false");
    await page.getByTestId("view-real").click();
    await expect(scene).toHaveAttribute("data-mode", "real");
  });

  for (const theme of ["light", "dark"] as const) {
    test(`a11y: analogy view has no serious or critical axe violations at 360 px (${theme})`, async ({ page }) => {
      await page.addInitScript((t) => localStorage.setItem("theme", t), theme);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await open(page, "?v=1&view=analogy");
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      const { violations } = await new AxeBuilder({ page }).analyze();
      const bad = violations
        .filter((v) => v.impact === "serious" || v.impact === "critical")
        .map((v) => `${v.id} ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
      expect(bad).toEqual([]);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }

  test("analogy: dragging balls and switching views does not pile up GPU buffers", async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { __gl: { created: number; deleted: number } };
      w.__gl = { created: 0, deleted: 0 };
      for (const C of [WebGLRenderingContext, WebGL2RenderingContext]) {
        const create = C.prototype.createBuffer;
        const remove = C.prototype.deleteBuffer;
        C.prototype.createBuffer = function (this: WebGLRenderingContext) {
          w.__gl.created++;
          return create.call(this);
        };
        C.prototype.deleteBuffer = function (this: WebGLRenderingContext, b: WebGLBuffer | null) {
          w.__gl.deleted++;
          return remove.call(this, b);
        };
      }
    });
    const live = () =>
      page.evaluate(() => {
        const gl = (window as unknown as { __gl: { created: number; deleted: number } }).__gl;
        return gl.created - gl.deleted;
      });
    await open(page, "?v=1&view=analogy");
    test.skip(!(await hasWebGL(page)), "no WebGL in this browser");
    const scene = page.getByTestId("scene");
    await expect(scene).toHaveAttribute("data-ready", "true", { timeout: 15_000 });
    await page.waitForTimeout(800);
    const before = await live();
    await page.getByTestId("analogy-move-1").focus();
    for (let i = 0; i < 20; i++) await page.keyboard.press(i % 2 ? "ArrowLeft" : "ArrowUp");
    for (let i = 0; i < 4; i++) {
      await page.getByTestId("view-real").click();
      await expect(scene).toHaveAttribute("data-ready", "true");
      await page.getByTestId("view-analogy").click();
      await expect(scene).toHaveAttribute("data-ready", "true");
    }
    await page.waitForTimeout(500);
    expect(await live()).toBeLessThan(before + 8);
  });
});
