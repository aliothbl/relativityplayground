import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { expect, type Page, test } from "@playwright/test";

/** The 3D code: the lazy scenes (Fabric, lab module 6) and the three.js / react-three chunk they share. */
const THREE_CHUNK = /FabricScene|StarflightGl|three|react-three/i;

function recordScripts(page: Page): string[] {
  const urls: string[] = [];
  page.on("request", (r) => {
    if (r.resourceType() === "script") urls.push(r.url());
  });
  return urls;
}

/** Counts WebGL buffers created and deleted, to catch GPU memory that is never freed. */
async function countGlBuffers(page: Page): Promise<void> {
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
}

const liveBuffers = (page: Page): Promise<number> =>
  page.evaluate(() => {
    const gl = (window as unknown as { __gl: { created: number; deleted: number } }).__gl;
    return gl.created - gl.deleted;
  });

/** Gzip budget of all the 3D code one page loads (techspec Build Order 3): 246 kB at three r187 + r3f 9 + drei 10. */
const SCENE_GZIP_BUDGET = 260_000;

async function hasWebGL(page: Page): Promise<boolean> {
  return page.evaluate(() => {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") ?? c.getContext("webgl"));
  });
}

test.describe("fabric 3D", () => {
  test("lazy: the 3D code is not loaded on other pages", async ({ page }) => {
    const urls = recordScripts(page);
    for (const path of ["/", "/space-trip/"]) {
      await page.goto(path);
      await page.waitForLoadState("networkidle");
    }
    expect(urls.filter((u) => THREE_CHUNK.test(u))).toEqual([]);
    for (const path of ["/", "/space-trip/"]) {
      const html = await (await page.request.get(path)).text();
      expect(html).not.toMatch(THREE_CHUNK);
    }
  });

  test("lazy: the SVG fallback never downloads the 3D code", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const urls = recordScripts(page);
    await page.goto("/spacetime-fabric/");
    await expect(page.getByTestId("fabric")).toHaveAttribute("data-loaded", "true");
    await page.waitForLoadState("networkidle");
    await expect(page.getByTestId("fabric")).toHaveAttribute("data-renderer", "svg");
    expect(urls.filter((u) => THREE_CHUNK.test(u))).toEqual([]);
    const html = await (await page.request.get("/spacetime-fabric/")).text();
    expect(html).not.toMatch(/FabricScene|three\.module/i);
  });

  test("lazy: module 6 without WebGL never downloads the 3D code", async ({ page }) => {
    // web/scenarios/starflight-renderer
    await page.emulateMedia({ reducedMotion: "reduce" });
    const urls = recordScripts(page);
    await page.goto("/lab/starflight/");
    await expect(page.getByTestId("starflight")).toHaveAttribute("data-loaded", "true");
    await page.waitForLoadState("networkidle");
    expect(urls.filter((u) => THREE_CHUNK.test(u))).toEqual([]);
  });

  test("lazy: three.js lives in one chunk and each scene stays within the 3D gzip budget", () => {
    // web/scenarios/starflight-renderer: both scenes share three.js, so neither page pays for it twice.
    test.skip(!!process.env["BASE_URL"], "reads the local build in dist/");
    const dir = join(process.cwd(), "dist", "_astro");
    const chunks = readdirSync(dir).filter((f) => f.endsWith(".js"));
    const text = (f: string) => readFileSync(join(dir, f), "utf8");
    // A build-level AC-6 guard that does not depend on chunk names: three's renderer is in one chunk.
    const withRenderer = chunks.filter((f) => text(f).includes("isWebGLRenderer"));
    expect(withRenderer).toHaveLength(1);
    const gzip = (f: string) => gzipSync(readFileSync(join(dir, f))).length;
    for (const name of ["FabricScene", "StarflightGl"]) {
      const scene = chunks.filter((f) => f.startsWith(`${name}.`));
      expect(scene, name).toHaveLength(1);
      const size = [...new Set([...scene, ...withRenderer])].reduce((sum, f) => sum + gzip(f), 0);
      expect(size, name).toBeLessThanOrEqual(SCENE_GZIP_BUDGET);
    }
  });

  test("lazy: with WebGL the 3D chunk loads and the scene draws and follows the object", async ({ page }) => {
    const urls = recordScripts(page);
    await page.goto("/spacetime-fabric/?v=1&o=black-hole&p=0.4");
    test.skip(!(await hasWebGL(page)), "no WebGL in this browser");
    await expect(page.getByTestId("fabric")).toHaveAttribute("data-renderer", "3d");
    const scene = page.getByTestId("scene");
    await expect(scene).toHaveAttribute("data-ready", "true", { timeout: 15_000 });
    await expect(scene.locator("canvas")).toBeVisible();
    // Positive control: the "not loaded" checks above use the same pattern.
    expect(urls.some((u) => THREE_CHUNK.test(u))).toBe(true);
    await expect(page.getByTestId("probe-horizon")).not.toHaveText("No event horizon");
    await expect(scene).toHaveAttribute("data-horizon", "true");
    // Switching objects keeps the scene alive and updates the numbers.
    await page.getByTestId("object-earth").click();
    await expect(page.getByTestId("probe-horizon")).toHaveText("No event horizon");
    await expect(scene.locator("canvas")).toBeVisible();
    await expect(scene).toHaveAttribute("data-horizon", "false");
  });

  test("collapse: in 3D the horizon appears when the star is compressed past 9/8 r_s", async ({ page }) => {
    await page.goto("/spacetime-fabric/?v=1&o=neutron-star");
    test.skip(!(await hasWebGL(page)), "no WebGL in this browser");
    const scene = page.getByTestId("scene");
    await expect(scene).toHaveAttribute("data-ready", "true", { timeout: 15_000 });
    await expect(scene).toHaveAttribute("data-horizon", "false");
    await page.getByTestId("compress-thumb").focus();
    await page.keyboard.press("End");
    await expect(scene).toHaveAttribute("data-horizon", "true");
    await expect(page.getByTestId("fabric")).toHaveAttribute("data-black-hole", "true");
  });

  test("probe: tapping the 3D grid moves the probe", async ({ page }) => {
    await page.goto("/spacetime-fabric/?v=1&o=neutron-star&p=0.5");
    test.skip(!(await hasWebGL(page)), "no WebGL in this browser");
    const scene = page.getByTestId("scene");
    await expect(scene).toHaveAttribute("data-ready", "true", { timeout: 15_000 });
    const box = await scene.boundingBox();
    if (!box) throw new Error("no scene");
    const before = new URL(page.url()).searchParams.get("p");
    // The well's centre sits near the middle of the canvas from the default camera.
    await page.mouse.click(box.x + box.width * 0.5, box.y + box.height * 0.55);
    await expect.poll(() => new URL(page.url()).searchParams.get("p")).not.toBe(before);
    expect(Number(new URL(page.url()).searchParams.get("p"))).toBeLessThan(0.5);
  });

  for (const [name, url, thumb] of [
    ["probe", "/spacetime-fabric/?v=1&o=neutron-star&p=0.5", "probe-thumb"],
    ["exaggeration", "/spacetime-fabric/?v=1&o=sun", "exaggeration-thumb"],
    ["compress", "/spacetime-fabric/?v=1&o=sun", "compress-thumb"],
  ] as const) {
    test(`memory: moving the ${name} slider does not pile up GPU buffers`, async ({ page }) => {
      await countGlBuffers(page);
      await page.goto(url);
      test.skip(!(await hasWebGL(page)), "no WebGL in this browser");
      const scene = page.getByTestId("scene");
      await expect(scene).toHaveAttribute("data-ready", "true", { timeout: 15_000 });
      await page.waitForTimeout(1000);
      const before = await liveBuffers(page);
      await page.getByTestId(thumb).focus();
      for (let i = 0; i < 30; i++) {
        await page.keyboard.press(i % 2 ? "ArrowLeft" : "ArrowRight");
        await page.waitForTimeout(30);
      }
      await page.waitForTimeout(500);
      // Before the fix each step leaked ~3 buffers (≈ 90 here); a quality step may swap a few.
      expect(await liveBuffers(page)).toBeLessThan(before + 8);
    });
  }
});
