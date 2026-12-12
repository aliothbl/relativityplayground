import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

/** Islands are inert until hydrated; the scenario also marks when it has read the URL. */
async function open(page: Page, query = "") {
  await page.goto(`/en/gravity-clocks/${query}`);
  await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
  await expect(page.getByTestId("gravity")).toHaveAttribute("data-loaded", "true");
}

const param = (page: Page, name: string) => new URL(page.url()).searchParams.get(name);

test.describe("gravity clocks", () => {
  test("home links to Gravity Clocks", async ({ page }) => {
    await page.goto("/en/");
    await page.getByTestId("home-gravity-link").click();
    await expect(page).toHaveURL(/\/en\/gravity-clocks\/$/);
  });

  test("url-state: a shared link restores the place, distance and stay", async ({ page }) => {
    await open(page, "?v=1&p=black-hole&bd=3&t=3600");
    await expect(page.getByTestId("place-black-hole")).toHaveAttribute("data-state", "on");
    await expect(page.getByTestId("bh-distance-readout")).toHaveText("3 × the horizon radius");
    await expect(page.getByTestId("duration-readout")).toHaveText("1 hour");
    await expect(page.getByTestId("result-rate")).toHaveText("0.816");
    await page.getByTestId("place-neutron-star").click();
    await expect.poll(() => param(page, "p")).toBe("neutron-star");
    expect(param(page, "bd")).toBeNull();
  });

  test("horizon: at 1.01 r_s the clock rate is 0.0995, the slider stops there and says why", async ({ page }) => {
    await open(page, "?v=1&p=black-hole&bd=2");
    await expect(page.getByTestId("bh-horizon-note")).toHaveCount(0);
    await page.getByTestId("bh-distance-thumb").focus();
    await page.keyboard.press("Home");
    await expect(page.getByTestId("bh-distance-readout")).toHaveText("1.01 × the horizon radius");
    await expect(page.getByTestId("result-rate")).toHaveText("0.0995");
    await expect(page.getByTestId("slowdown")).toHaveText("Your clock ticks 10 times slower than a clock far away.");
    await expect(page.getByTestId("bh-horizon-note")).toBeVisible();
    // Trying to go further does nothing: the slider's minimum is 1.01.
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("PageDown");
    await expect(page.getByTestId("bh-distance-readout")).toHaveText("1.01 × the horizon radius");
    await expect.poll(() => param(page, "bd")).toBe("1.01");
    // A hand-made URL inside the horizon falls back to the default distance.
    await open(page, "?v=1&p=black-hole&bd=0.5");
    await expect(page.getByTestId("bh-distance-readout")).toHaveText("2 × the horizon radius");
  });

  test("combined: ISS speed wins, GPS gravity wins, against a clock at sea level", async ({ page }) => {
    await open(page, "?v=1&p=iss&t=86400");
    await expect(page.getByTestId("combined")).toHaveCount(0);
    await page.getByTestId("combined-toggle").check();
    await expect(page.getByTestId("combined-gravity")).toContainText("gains");
    await expect(page.getByTestId("combined-speed")).toContainText("loses");
    await expect(page.getByTestId("combined-net")).toContainText("loses");
    await expect(page.getByTestId("combined-verdict")).toHaveText(
      "Speed wins: the orbiting clock ends up behind the one at sea level.",
    );
    await expect.poll(() => param(page, "cm")).toBe("1");

    await page.getByTestId("place-gps").click();
    await expect(page.getByTestId("combined-gravity")).toHaveText("gains 45.7 microseconds");
    await expect(page.getByTestId("combined-speed")).toHaveText("loses 7.21 microseconds");
    await expect(page.getByTestId("combined-net")).toHaveText("gains 38.4 microseconds");
    await expect(page.getByTestId("combined-verdict")).toHaveText(
      "Gravity wins: the orbiting clock ends up ahead of the one at sea level.",
    );

    // Not an orbit: no toggle, no breakdown.
    await page.getByTestId("place-sun").click();
    await expect(page.getByTestId("combined-toggle")).toHaveCount(0);
    await expect(page.getByTestId("combined")).toHaveCount(0);
  });

  test("launch: the far-away clock ends ahead by the difference", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, "?v=1&p=black-hole&bd=1.01&t=3600");
    await page.getByTestId("gravity-launch-button").click();
    await expect(page.getByTestId("clock-you-time")).toHaveText("1 hour");
    await expect(page.getByTestId("clock-far-time")).toHaveText("10 hours");
    await expect(page.getByTestId("result-far")).toHaveText("10 hours");
  });

  test("duration stops set exact values and tiny effects stay readable", async ({ page }) => {
    await open(page, "?v=1&p=sea-level");
    await page.getByTestId("duration-stop-hour").click();
    await expect(page.getByTestId("result-difference")).toHaveText("2.5 microseconds");
    await expect(page.getByTestId("slowdown")).toContainText("parts per billion");
    await page.getByTestId("duration-stop-decade").click();
    await expect(page.getByTestId("duration-readout")).toHaveText("10 years");
    await expect.poll(() => param(page, "t")).toBe("315576000");
  });

  for (const theme of ["light", "dark"] as const) {
    test(`a11y: no serious or critical axe violations and no horizontal scroll at 360 px (${theme})`, async ({
      page,
    }) => {
      await page.addInitScript((t) => localStorage.setItem("theme", t), theme);
      await page.emulateMedia({ reducedMotion: "reduce" });
      const scan = async (state: string) => {
        const { violations } = await new AxeBuilder({ page }).analyze();
        const bad = violations
          .filter((v) => v.impact === "serious" || v.impact === "critical")
          .map((v) => `${state}: ${v.id} (${v.impact}) ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
        expect(bad).toEqual([]);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow, `${state}: horizontal overflow`).toBeLessThanOrEqual(0);
      };
      await open(page);
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      await scan("default");
      await open(page, "?v=1&p=black-hole&bd=1.01");
      await scan("horizon");
      await open(page, "?v=1&p=gps&cm=1");
      await page.getByTestId("gravity-launch-button").click();
      await scan("gps combined, launched");
    });
  }

  test("a11y: keyboard moves between places and through the duration slider", async ({ page }) => {
    await open(page, "?v=1&p=sea-level");
    await page.getByTestId("place-sea-level").focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByTestId("place-everest")).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("place-everest")).toHaveAttribute("data-state", "on");
    const before = await page.getByTestId("duration-readout").textContent();
    await page.getByTestId("duration-thumb").focus();
    await page.keyboard.press("PageUp");
    await expect(page.getByTestId("duration-readout")).not.toHaveText(before ?? "");
  });
});

/** The TeX source KaTeX embeds in its MathML (<annotation encoding="application/x-tex">). */
const tex = (page: Page, id: string) =>
  page.getByTestId(`math-${id}`).locator('annotation[encoding="application/x-tex"]').textContent();
const reEscape = (v: string | null) => (v ?? "∅").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

test.describe("gravity explain", () => {
  const places = [
    ["sea-level", "?v=1&p=sea-level&t=3600"],
    ["everest", "?v=1&p=everest"],
    ["iss", "?v=1&p=iss"],
    ["gps", "?v=1&p=gps&t=86400"],
    ["sun", "?v=1&p=sun"],
    ["white-dwarf", "?v=1&p=white-dwarf"],
    ["neutron-star", "?v=1&p=neutron-star"],
    ["black-hole", "?v=1&p=black-hole&bd=1.01&t=3600"],
  ] as const;

  for (const [name, query] of places) {
    test(`explain: three tabs and the card's numbers in the Math tab (${name})`, async ({ page }) => {
      await open(page, query);
      const card = {
        you: await page.getByTestId("result-you").textContent(),
        far: await page.getByTestId("result-far").textContent(),
        rate: await page.getByTestId("result-rate").textContent(),
      };
      await page.getByTestId("why-button").click();
      await expect(page.getByTestId("why-simple")).toContainText(card.rate ?? "∅");
      await expect(page.getByTestId("why-simple")).toContainText(card.far ?? "∅");
      await page.getByTestId("why-tab-curious").click();
      await expect(page.getByTestId("why-curious-deeper")).toBeVisible();
      await expect(page.getByTestId("why-curious-horizon")).toHaveCount(name === "black-hole" ? 1 : 0);
      await page.getByTestId("why-tab-math").click();
      await expect(page.getByTestId("math-steps")).toHaveAttribute("data-ready", "true");
      expect(await tex(page, "rate")).toMatch(new RegExp(`&= \\\\text\\{${reEscape(card.rate)}\\}\\s*\\\\end\\{aligned\\}$`));
      expect(await tex(page, "far")).toMatch(new RegExp(`&= \\\\text\\{${reEscape(card.far)}\\}\\s*\\\\end\\{aligned\\}$`));
      expect(await tex(page, "far")).toContain(`\\text{${card.you}}}{\\text{${card.rate}}}`);
      await expect(page.getByTestId("math-weak")).toHaveCount(name === "iss" || name === "gps" ? 1 : 0);
    });
  }

  test("explain: KaTeX is fetched only when the drawer opens; fun facts link their sources", async ({ page }) => {
    const urls: string[] = [];
    page.on("request", (r) => urls.push(r.url()));
    await open(page);
    expect(urls.filter((u) => /katex/i.test(u))).toEqual([]);
    await expect(page.getByTestId("gravity-fact-gps").getByRole("link")).toHaveAttribute("href", /wikipedia\.org/);
    await expect(page.getByTestId("gravity-fact-stairs").getByRole("link")).toHaveAttribute("href", /nist\.gov/);
    await page.getByTestId("why-button").click();
    await page.getByTestId("why-tab-math").click();
    await expect(page.getByTestId("math-steps")).toHaveAttribute("data-ready", "true");
    expect(urls.some((u) => /katex/i.test(u))).toBe(true);
  });

  test("explain-a11y: focus trap, Esc closes, focus returns, no axe violations in any tab", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, "?v=1&p=gps&cm=1");
    const trigger = page.getByTestId("why-button");
    await trigger.focus();
    await page.keyboard.press("Enter");
    const drawer = page.getByTestId("why-drawer");
    await expect(drawer).toBeVisible();
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press("Tab");
      expect(await drawer.evaluate((d) => d.contains(document.activeElement))).toBe(true);
    }
    for (const tab of ["simple", "curious", "math"] as const) {
      await page.getByTestId(`why-tab-${tab}`).click();
      if (tab === "math") await expect(page.getByTestId("math-steps")).toHaveAttribute("data-ready", "true");
      const { violations } = await new AxeBuilder({ page }).include('[data-testid="why-drawer"]').analyze();
      const bad = violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => `${tab}: ${v.id}`);
      expect(bad).toEqual([]);
    }
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
    await expect(trigger).toBeFocused();
  });
});
