import { expect, type Page, test } from "@playwright/test";

/** The 3D chunk: the lazy FabricScene module and three.js / react-three. */
const THREE_CHUNK = /FabricScene|three|react-three/i;

function recordScripts(page: Page): string[] {
  const urls: string[] = [];
  page.on("request", (r) => {
    if (r.resourceType() === "script") urls.push(r.url());
  });
  return urls;
}

async function hasWebGL(page: Page): Promise<boolean> {
  return page.evaluate(() => {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") ?? c.getContext("webgl"));
  });
}

test.describe("fabric 3D", () => {
  test("lazy: the 3D code is not loaded on other pages", async ({ page }) => {
    const urls = recordScripts(page);
    for (const path of ["/en/", "/en/space-trip/"]) {
      await page.goto(path);
      await page.waitForLoadState("networkidle");
    }
    expect(urls.filter((u) => THREE_CHUNK.test(u))).toEqual([]);
    for (const path of ["/en/", "/en/space-trip/"]) {
      const html = await (await page.request.get(path)).text();
      expect(html).not.toMatch(THREE_CHUNK);
    }
  });

  test("lazy: the SVG fallback never downloads the 3D code", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const urls = recordScripts(page);
    await page.goto("/en/spacetime-fabric/");
    await expect(page.getByTestId("fabric")).toHaveAttribute("data-loaded", "true");
    await page.waitForLoadState("networkidle");
    await expect(page.getByTestId("fabric")).toHaveAttribute("data-renderer", "svg");
    expect(urls.filter((u) => THREE_CHUNK.test(u))).toEqual([]);
    const html = await (await page.request.get("/en/spacetime-fabric/")).text();
    expect(html).not.toMatch(/FabricScene|three\.module/i);
  });

  test("lazy: with WebGL the 3D scene loads and renders the same probe values", async ({ page }) => {
    await page.goto("/en/spacetime-fabric/?v=1&o=black-hole&p=0.4");
    test.skip(!(await hasWebGL(page)), "no WebGL in this browser");
    await expect(page.getByTestId("fabric")).toHaveAttribute("data-renderer", "3d");
    const scene = page.getByTestId("scene");
    await expect(scene).toHaveAttribute("data-ready", "true", { timeout: 15_000 });
    await expect(scene.locator("canvas")).toBeVisible();
    await expect(page.getByTestId("probe-horizon")).not.toHaveText("No event horizon");
    await expect(scene).toHaveAttribute("data-horizon", "true");
    // Switching objects keeps the scene alive and updates the numbers.
    await page.getByTestId("object-earth").click();
    await expect(page.getByTestId("probe-horizon")).toHaveText("No event horizon");
    await expect(scene.locator("canvas")).toBeVisible();
    await expect(scene).toHaveAttribute("data-horizon", "false");
  });

  test("collapse: in 3D the horizon appears when the star is compressed past 9/8 r_s", async ({ page }) => {
    await page.goto("/en/spacetime-fabric/?v=1&o=neutron-star");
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
    await page.goto("/en/spacetime-fabric/?v=1&o=neutron-star&p=0.5");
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
});
