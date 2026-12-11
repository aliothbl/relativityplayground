import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

async function open(page: Page, query = "") {
  await page.goto(`/en/space-trip/${query}`);
  await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
  await expect(page.getByTestId("space-trip")).toHaveAttribute("data-loaded", "true");
}

/** The TeX source KaTeX embeds in its MathML (<annotation encoding="application/x-tex">). */
const tex = (page: Page, id: string) =>
  page.getByTestId(`math-${id}`).locator('annotation[encoding="application/x-tex"]').textContent();

test.describe("explain", () => {
  const scenarios = [
    ["default", ""],
    ["round trip near c", "?v=1&d=andromeda&g=0.000001&rt=1&ta=20&wa=20"],
    ["car speed to the Moon", "?v=1&d=moon&g=0.9999995459"],
    ["custom km", "?v=1&d=custom&dist=12345&unit=km&g=0.1"],
  ] as const;

  for (const [name, query] of scenarios) {
    test(`math-matches: the Math tab substitutes the results card values (${name})`, async ({ page }) => {
      await open(page, query);
      const card = {
        gamma: await page.getByTestId("result-gamma").textContent(),
        earth: await page.getByTestId("result-earth").textContent(),
        traveler: await page.getByTestId("result-traveler").textContent(),
      };
      await page.getByTestId("why-button").click();
      await page.getByTestId("why-tab-math").click();
      await expect(page.getByTestId("math-steps")).toHaveAttribute("data-ready", "true");
      // Each equation ends with "= <the card value>" (last line of the aligned block).
      const last = (v: string | null) => new RegExp(`&= \\\\text\\{${escape(v)}\\}\\s*\\\\end\\{aligned\\}$`);
      expect(await tex(page, "gamma")).toMatch(last(card.gamma));
      expect(await tex(page, "earth")).toMatch(last(card.earth));
      expect(await tex(page, "traveler")).toMatch(last(card.traveler));
      // γ and t_Earth feed the traveler step with the same strings.
      expect(await tex(page, "traveler")).toContain(`\\text{${card.earth}}}{\\text{${card.gamma}}}`);
      // The Simple tab speaks the same numbers.
      await page.getByTestId("why-tab-simple").click();
      for (const v of Object.values(card)) await expect(page.getByTestId("why-simple")).toContainText(v ?? "∅");
    });
  }

  test("keyboard: the drawer opens from the keyboard, traps focus, switches tabs and closes on Esc", async ({
    page,
  }) => {
    await open(page);
    const trigger = page.getByTestId("why-button");
    await trigger.focus();
    await page.keyboard.press("Enter");
    const drawer = page.getByTestId("why-drawer");
    await expect(drawer).toBeVisible();
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press("Tab");
      expect(await drawer.evaluate((d) => d.contains(document.activeElement))).toBe(true);
    }
    await page.getByTestId("why-tab-simple").focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByTestId("why-tab-curious")).toHaveAttribute("data-state", "active");
    await expect(page.getByTestId("light-clock")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("lazy: KaTeX is fetched only when the drawer opens", async ({ page }) => {
    const urls: string[] = [];
    page.on("request", (r) => urls.push(r.url()));
    await open(page);
    expect(urls.filter((u) => /katex/i.test(u))).toEqual([]);
    const html = await (await page.request.get("/en/space-trip/")).text();
    expect(html).not.toMatch(/katex/i);
    await page.getByTestId("why-button").click();
    await page.getByTestId("why-tab-math").click();
    await expect(page.getByTestId("math-steps")).toHaveAttribute("data-ready", "true");
    expect(urls.some((u) => /katex/i.test(u))).toBe(true);
  });

  for (const theme of ["light", "dark"] as const) {
    test(`a11y: the open drawer has no serious or critical axe violations (${theme})`, async ({ page }) => {
      await page.addInitScript((t) => localStorage.setItem("theme", t), theme);
      await open(page, "?v=1&d=andromeda&g=0.000001&rt=1&ta=20&wa=20");
      await page.getByTestId("why-button").click();
      for (const tab of ["simple", "curious", "math"]) {
        await page.getByTestId(`why-tab-${tab}`).click();
        if (tab === "math") await expect(page.getByTestId("math-steps")).toHaveAttribute("data-ready", "true");
        const { violations } = await new AxeBuilder({ page }).include('[data-testid="why-drawer"]').analyze();
        const bad = violations
          .filter((v) => v.impact === "serious" || v.impact === "critical")
          .map((v) => `${tab}: ${v.id} ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
        expect(bad).toEqual([]);
      }
    });
  }
});

function escape(s: string | null): string {
  return (s ?? "∅").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
