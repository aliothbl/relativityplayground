import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

async function open(page: Page, query = "") {
  await page.goto(`/en/spacetime-fabric/${query}`);
  await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
  await expect(page.getByTestId("fabric")).toHaveAttribute("data-loaded", "true");
}

const param = (page: Page, name: string) => new URL(page.url()).searchParams.get(name);

test.describe("fabric light and orbits", () => {
  test("light: a ray grazing the Sun bends 1.75 arcseconds, drawn with a stated factor", async ({ page }) => {
    await open(page, "?v=1&o=sun");
    const panel = page.getByTestId("launch");
    await page.getByTestId("launch-distance-thumb").focus();
    await page.keyboard.press("End");
    await expect(page.getByTestId("launch-distance")).toHaveText("Aimed to pass the center at 695,700 kilometers");
    await page.getByTestId("launch-go").click();
    await expect(panel).toHaveAttribute("data-outcome", "pass");
    await expect(page.getByTestId("launch-angle")).toHaveText("Bends by 1.75 arcseconds");
    await expect(page.getByTestId("launch-factor")).toContainText("Bend drawn ×");
    await expect(page.getByTestId("launch-view")).toHaveAttribute("data-complete", "true");
    await expect.poll(() => param(page, "l")).toBe("light");
    expect(param(page, "ld")).toBe("1");
  });

  test("light: close to a black hole it falls in, a bit further it passes with a caveat", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, "?v=1&o=black-hole&l=light&ld=1");
    await expect(page.getByTestId("launch")).toHaveAttribute("data-outcome", "captured");
    await expect(page.getByTestId("launch-outcome")).toContainText("Falls into the black hole");
    await expect(page.getByTestId("launch-horizon")).toBeVisible();
    await page.getByTestId("launch-distance-thumb").focus();
    // The edge of this view is 4.5 r_s: outside the 2.6 r_s capture limit, still strong field.
    await page.keyboard.press("Home");
    await expect(page.getByTestId("launch")).toHaveAttribute("data-outcome", "pass");
    await expect(page.getByTestId("launch-caveat")).toBeVisible();
  });

  test("orbit: a marble at circular speed orbits; with reduced motion the whole path shows at once", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, "?v=1&o=sun");
    await page.getByTestId("launch-marble").click();
    await page.getByTestId("launch-go").click();
    const view = page.getByTestId("launch-view");
    await expect(view).toHaveAttribute("data-complete", "true");
    expect(Number(await view.getAttribute("data-points"))).toBeGreaterThan(300);
    await expect(page.getByTestId("launch")).toHaveAttribute("data-outcome", "orbit");
    await expect(page.getByTestId("launch-outcome")).toHaveText(/^Orbits: one lap takes .+\.$/);
    // No dash animation was applied: the path is drawn whole.
    expect(await page.getByTestId("launch-path").evaluate((el) => (el as SVGPathElement).style.strokeDashoffset)).toBe(
      "",
    );
    // Faster than √2 × circular speed, it escapes.
    await page.getByTestId("launch-speed-thumb").focus();
    await page.keyboard.press("End");
    await expect(page.getByTestId("launch-speed")).toHaveText("Marble speed: 1.8 × Newton’s circular speed");
    await expect(page.getByTestId("launch")).toHaveAttribute("data-outcome", "escape");
    await expect.poll(() => param(page, "lf")).toBe("1.8");
  });

  test("orbit: with motion the path is drawn over time, and a shared URL restores the launch", async ({ page }) => {
    await open(page, "?v=1&o=sun");
    await page.getByTestId("launch-marble").click();
    await page.getByTestId("launch-go").click();
    const view = page.getByTestId("launch-view");
    await expect(view).toHaveAttribute("data-complete", "false");
    await expect(view).toHaveAttribute("data-complete", "true", { timeout: 5000 });
    await page.getByTestId("launch-speed-thumb").focus();
    await page.keyboard.press("ArrowLeft");
    await expect.poll(() => param(page, "lf")).toBe("0.95");
    await page.reload();
    await expect(page.getByTestId("fabric")).toHaveAttribute("data-loaded", "true");
    await expect(page.getByTestId("launch")).toHaveAttribute("data-kind", "marble");
    await expect(page.getByTestId("launch-speed")).toHaveText("Marble speed: 0.95 × Newton’s circular speed");
    await expect(page.getByTestId("launch-view")).toBeVisible();
  });

  test("orbit: close to compact objects relativity decides; from the Sun's surface it still orbits", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    // Neutron star at Newton's circular speed, 3 r_s out: relativity pulls it down onto the surface.
    await open(page, "?v=1&o=neutron-star&l=marble&ld=1&lf=1");
    await expect(page.getByTestId("launch")).toHaveAttribute("data-outcome", "hits");
    await expect(page.getByTestId("launch-outcome")).toContainText("worked out with full relativity");
    await expect(page.getByTestId("launch-caveat")).toHaveCount(0);
    await expect(page.getByTestId("launch-note")).toHaveCount(0);
    // Black hole at the innermost stable orbit: captured.
    await open(page, "?v=1&o=black-hole&l=marble&ld=1&lf=1");
    await expect(page.getByTestId("launch")).toHaveAttribute("data-outcome", "captured");
    await expect(page.getByTestId("launch-outcome")).toContainText("Falls into the black hole");
    await expect(page.getByTestId("launch-caveat")).toHaveCount(0);
    // Launched from the Sun's surface a little above circular speed: an orbit grazing the surface.
    await open(page, "?v=1&o=sun&l=marble&ld=1&lf=1.2");
    await expect(page.getByTestId("launch")).toHaveAttribute("data-outcome", "orbit");
    await expect(page.getByTestId("launch-note")).toBeVisible();
    // The outcome is announced once on Launch.
    await page.getByTestId("launch-go").click();
    await expect(page.getByTestId("launch-announce")).toHaveText(/^Orbits: one lap takes /);
  });

  for (const theme of ["light", "dark"] as const) {
    test(`a11y: the light and orbits panel has no serious or critical violations at 360 px (${theme})`, async ({
      page,
    }) => {
      await page.addInitScript((t) => localStorage.setItem("theme", t), theme);
      await page.emulateMedia({ reducedMotion: "reduce" });
      for (const query of ["?v=1&o=sun&l=light&ld=1", "?v=1&o=neutron-star&l=marble&ld=0.5&lf=1.2"]) {
        await open(page, query);
        await expect(page.getByTestId("launch-view")).toBeVisible();
        const { violations } = await new AxeBuilder({ page }).analyze();
        const bad = violations
          .filter((v) => v.impact === "serious" || v.impact === "critical")
          .map((v) => `${query}: ${v.id} ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
        expect(bad).toEqual([]);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow).toBeLessThanOrEqual(0);
      }
    });
  }
});
