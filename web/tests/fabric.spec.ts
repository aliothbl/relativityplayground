import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { PRESET_IDS } from "../src/scenarios/fabric/presets";
import { stateForPreset } from "../src/scenarios/fabric/state";
import { bodyOf, depthAt, effectiveExaggeration, viewExtent } from "../src/scenarios/fabric/view";

async function open(page: Page, query = "") {
  await page.goto(`/spacetime-fabric/${query}`);
  await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
  await expect(page.getByTestId("fabric")).toHaveAttribute("data-loaded", "true");
}

const PROBE_IDS = ["probe-distance", "probe-rate", "probe-lost", "probe-escape", "probe-horizon"];
const probeTexts = (page: Page) => Promise.all(PROBE_IDS.map((id) => page.getByTestId(id).textContent()));

test.describe("fabric", () => {
  test("probe: preset objects show the reference numbers at their surface", async ({ page }) => {
    // p=0.25 puts the probe exactly at the surface (the view spans 4 radii).
    await open(page, "?v=1&o=earth&p=0.25");
    await expect(page.getByTestId("probe-distance")).toHaveText("6,378 kilometers");
    await expect(page.getByTestId("probe-lost")).toHaveText("21.9 milliseconds");
    await expect(page.getByTestId("probe-rate")).toHaveText("0.9999999993046");
    await expect(page.getByTestId("probe-escape")).toHaveText("11.2 kilometers per second");
    await expect(page.getByTestId("probe-horizon")).toHaveText("No event horizon");
    await expect(page.getByTestId("object-summary")).toContainText("Schwarzschild radius: 8.87 millimeters");
    await expect(page.getByTestId("exaggeration-readout")).toHaveText("Depth shown × 10,000");

    await page.getByTestId("object-sun").click();
    await page.getByTestId("probe-thumb").focus();
    await page.keyboard.press("Home");
    for (let i = 0; i < 250; i += 10) await page.keyboard.press("PageUp");
    await expect(page.getByTestId("probe-lost")).toHaveText("1.12 minutes"); // 67 s
    await expect(page.getByTestId("object-summary")).toContainText("Schwarzschild radius: 2.953 kilometers");

    await open(page, "?v=1&o=neutron-star&p=0.25");
    await expect(page.getByTestId("probe-rate")).toHaveText("0.8096");
    await expect(page.getByTestId("probe-escape")).toHaveText("58.7% of light speed");
    await expect(page.getByTestId("exaggeration-readout")).toHaveText("True scale: depth not exaggerated");

    await open(page, "?v=1&o=black-hole&p=0");
    await expect(page.getByTestId("probe-rate")).toHaveText("0");
    await expect(page.getByTestId("probe-horizon")).toHaveText("0 meters");
    await expect(page.getByTestId("probe-escape")).toHaveText("100% of light speed");
    await expect(page.getByTestId("compress-disabled")).toBeVisible();
  });

  test("probe: every preset draws the right well depth (SVG)", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const id of PRESET_IDS) {
      const s = stateForPreset(id);
      const body = bodyOf(s);
      const extent = viewExtent(body);
      const k = effectiveExaggeration(s, body, extent);
      const expected = ((depthAt(0, body, extent) * 10 ** k) / extent).toFixed(6);
      await open(page, `?v=1&o=${id}`);
      // The cross-section samples the centre exactly (odd sample count).
      await expect(page.getByTestId("cross-section"), id).toHaveAttribute("data-depth", expected);
    }
  });

  test("probe: a custom object typed in reproduces the matching preset's numbers", async ({ page }) => {
    await open(page, "?v=1&o=neutron-star&p=0.25");
    const preset = await probeTexts(page);
    await open(page, "?v=1&o=earth&p=0.25");
    await page.getByTestId("object-custom").click();
    await page.getByTestId("custom-mass").fill("1.4");
    await page.getByTestId("custom-unit").selectOption("sun");
    await page.getByTestId("custom-radius").fill("12");
    await page.getByTestId("probe-thumb").focus();
    await page.keyboard.press("Home");
    for (let i = 0; i < 250; i += 10) await page.keyboard.press("PageUp");
    expect(await probeTexts(page)).toEqual(preset);
    await page.getByTestId("custom-radius").fill("0");
    await expect(page.getByTestId("custom-radius")).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByRole("alert")).toBeVisible();
    expect(await probeTexts(page)).toEqual(preset);
    // An empty radius is a black hole of that mass.
    await page.getByTestId("custom-radius").fill("");
    await expect(page.getByTestId("fabric")).toHaveAttribute("data-black-hole", "true");
    await expect(page.getByRole("alert")).toHaveCount(0);
  });

  test("url-state: a custom black hole from a URL loads without errors", async ({ page }) => {
    await open(page, "?v=1&o=custom&m=10&mu=sun&r0=bh");
    await expect(page.getByTestId("fabric")).toHaveAttribute("data-black-hole", "true");
    await expect(page.getByTestId("custom-radius")).toHaveValue("");
    await expect(page.getByTestId("custom-radius")).toHaveAttribute("aria-invalid", "false");
    await page.getByTestId("custom-mass").fill("20");
    await expect.poll(() => new URL(page.url()).searchParams.get("m")).toBe("20");
  });

  test("collapse: compressing past 9/8 r_s turns the star into a black hole with the horizon marked", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" }); // the SVG view; the 3D horizon is in fabric-3d.spec
    await open(page, "?v=1&o=sun");
    await expect(page.getByTestId("fabric")).toHaveAttribute("data-renderer", "svg");
    const fabric = page.getByTestId("fabric");
    await expect(fabric).toHaveAttribute("data-black-hole", "false");
    await expect(page.getByTestId("horizon")).toHaveCount(0);
    const thumb = page.getByTestId("compress-thumb");
    await thumb.focus();
    await page.keyboard.press("End");
    await expect(fabric).toHaveAttribute("data-black-hole", "true");
    await expect(page.getByTestId("compress-readout")).toContainText("Collapsed into a black hole");
    await expect(page.getByTestId("horizon")).toBeVisible();
    await expect(page.getByTestId("probe-horizon")).not.toHaveText("No event horizon");
    await expect(page.getByTestId("legend-slow")).toHaveText("At the horizon: time stops");
    await expect(page.getByTestId("compress-limit")).toBeVisible();
    // Just above the limit it is still a (very compact) star: step back position by position (the limit is ~10 steps from the end for the Sun).
    for (let i = 0; i < 20 && (await fabric.getAttribute("data-black-hole")) === "true"; i++) {
      await page.keyboard.press("ArrowLeft");
    }
    await expect(fabric).toHaveAttribute("data-black-hole", "false");
    await expect(page.getByTestId("horizon")).toHaveCount(0);
    const km = Number((await page.getByTestId("compress-readout").textContent())?.replace(/[^0-9.]/g, ""));
    expect(km).toBeGreaterThan(3.32); // 9/8 r_s of the Sun = 3.322 km
    expect(km).toBeLessThan(4);
    await page.keyboard.press("Home");
    await expect(page.getByTestId("compress-readout")).toHaveText("Radius: 695,700 kilometers");
  });

  test("url-state: a shared URL restores object, compression, exaggeration and probe", async ({ page }) => {
    const query = "?v=1&o=custom&m=2&mu=sun&r0=20&rk=9&x=0&p=0.7&pa=1";
    await open(page, query);
    const before = await probeTexts(page);
    await expect(page.getByTestId("object-custom")).toHaveAttribute("data-state", "on");
    await expect(page.getByTestId("custom-mass")).toHaveValue("2");
    await expect(page.getByTestId("custom-radius")).toHaveValue("20");
    await expect(page.getByTestId("compress-readout")).toHaveText("Radius: 9 kilometers");
    await page.reload();
    await expect(page.getByTestId("fabric")).toHaveAttribute("data-loaded", "true");
    expect(await probeTexts(page)).toEqual(before);
    expect(new URL(page.url()).search).toBe(query);
    // Changing an input rewrites the URL in place.
    const history = await page.evaluate(() => window.history.length);
    await page.getByTestId("object-black-hole").click();
    await expect.poll(() => new URL(page.url()).searchParams.get("o")).toBe("black-hole");
    expect(await page.evaluate(() => window.history.length)).toBe(history);
  });

  test("url-state: an invalid URL falls back to the Earth", async ({ page }) => {
    await open(page, "?v=1&o=pluto&p=9");
    await expect(page.getByTestId("object-earth")).toHaveAttribute("data-state", "on");
    expect(new URL(page.url()).searchParams.get("p")).toBe("0.5");
  });

  test("fallback: with reduced motion the SVG cross-section shows the same probe values", async ({ page }) => {
    await open(page, "?v=1&o=neutron-star&p=0.3");
    const normal = await probeTexts(page);
    const webgl = await page.evaluate(() => !!document.createElement("canvas").getContext("webgl"));
    if (webgl) await expect(page.getByTestId("fabric")).toHaveAttribute("data-renderer", "3d");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, "?v=1&o=neutron-star&p=0.3");
    await expect(page.getByTestId("fabric")).toHaveAttribute("data-renderer", "svg");
    await expect(page.getByTestId("cross-section")).toBeVisible();
    expect(await probeTexts(page)).toEqual(normal);
    // Tapping the cross-section moves the probe.
    const box = await page.getByTestId("cross-section").boundingBox();
    if (!box) throw new Error("no cross-section");
    await page.mouse.click(box.x + box.width * 0.95, box.y + box.height * 0.2);
    await expect.poll(() => Number(new URL(page.url()).searchParams.get("p"))).toBeGreaterThan(0.8);
  });

  test("fallback: without WebGL the SVG cross-section shows the same probe values", async ({ page }) => {
    await open(page, "?v=1&o=sun&p=0.6");
    const normal = await probeTexts(page);
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
        if (type.startsWith("webgl")) return null;
        return (original as (...a: unknown[]) => unknown).call(this, type, ...rest);
      } as typeof original;
    });
    await open(page, "?v=1&o=sun&p=0.6");
    await expect(page.getByTestId("fabric")).toHaveAttribute("data-renderer", "svg");
    await expect(page.getByTestId("cross-section")).toBeVisible();
    expect(await probeTexts(page)).toEqual(normal);
  });

  for (const theme of ["light", "dark"] as const) {
    test(`a11y: no serious or critical axe violations and no horizontal scroll at 360 px (${theme})`, async ({
      page,
    }) => {
      await page.addInitScript((t) => localStorage.setItem("theme", t), theme);
      await page.emulateMedia({ reducedMotion: "reduce" });
      const scan = async (state: string, include?: string) => {
        const axe = new AxeBuilder({ page });
        if (include) axe.include(include);
        const { violations } = await axe.analyze();
        const bad = violations
          .filter((v) => v.impact === "serious" || v.impact === "critical")
          .map((v) => `${state}: ${v.id} ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
        expect(bad).toEqual([]);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow, `${state}: horizontal overflow`).toBeLessThanOrEqual(0);
      };
      await open(page);
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      await scan("earth");
      await open(page, "?v=1&o=sun&rk=3");
      await scan("collapsed sun");
      await page.getByTestId("object-custom").click();
      await page.getByTestId("custom-mass").fill("-1");
      await scan("custom, invalid");
      await page.getByTestId("fabric-why-button").click();
      await expect(page.getByTestId("fabric-why-drawer")).toBeVisible();
      await scan("why drawer", '[data-testid="fabric-why-drawer"]');
    });
  }

  test("release: the home page links the Spacetime Fabric and the page is indexable", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("home-fabric-link").click();
    await expect(page).toHaveURL(/:\/\/[^/]+\/spacetime-fabric\/$/);
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
    await expect(page.getByTestId("fabric")).toHaveAttribute("data-loaded", "true");
  });

  test("why: the drawer explains where the rubber sheet misleads and what the Analogy view is", async ({ page }) => {
    await open(page);
    await page.getByTestId("fabric-why-button").click();
    const drawer = page.getByTestId("fabric-why-drawer");
    await expect(drawer).toContainText("Where the rubber sheet misleads");
    await expect(drawer).toContainText("gravity to explain gravity");
    await expect(drawer).toContainText("time running slower closer to the ground");
    await expect(drawer).toContainText("The Analogy view");
  });
});
