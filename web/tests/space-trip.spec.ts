import { expect, type Page, test } from "@playwright/test";

/** Islands are inert until hydrated; the scenario also marks when it has read the URL. */
async function open(page: Page, query = "") {
  await page.goto(`/en/space-trip/${query}`);
  await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
  await expect(page.getByTestId("space-trip")).toHaveAttribute("data-loaded", "true");
}

test.describe("space trip", () => {
  test("url-state: loading a scenario URL restores inputs and results", async ({ page }) => {
    await open(page, "?v=1&d=andromeda&g=0.000001");
    await expect(page.getByTestId("summary-destination")).toHaveText("Andromeda");
    await expect(page.getByTestId("summary-speed")).toHaveText("99.9999% of light speed");
    await expect(page.getByTestId("result-earth")).toHaveText("2.54 million years");
    // The URL stays canonical (replaceState; the no-new-history check lives with the inputs, task 3.0).
    expect(new URL(page.url()).searchParams.get("g")).toBe("0.000001");
  });

  test("url-state: custom distance and round trip survive a reload", async ({ page }) => {
    await open(page, "?v=1&d=custom&dist=12&unit=ly&g=0.01&rt=1&ta=8&wa=35");
    await expect(page.getByTestId("summary-destination")).toHaveText("12 light-years");
    await page.reload();
    await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
    await expect(page.getByTestId("summary-destination")).toHaveText("12 light-years");
    const q = new URL(page.url()).searchParams;
    expect([q.get("rt"), q.get("ta"), q.get("wa")]).toEqual(["1", "8", "35"]);
  });

  test("url-state: an invalid URL falls back to the default scenario", async ({ page }) => {
    await open(page, "?v=1&d=pluto&g=7");
    await expect(page.getByTestId("summary-destination")).toHaveText("Proxima Centauri");
    await expect(page.getByTestId("summary-speed")).toHaveText("50% of light speed");
    expect(new URL(page.url()).searchParams.get("d")).toBe("proxima");
  });

  test("home links to the Space Trip", async ({ page }) => {
    await page.goto("/en/");
    await page.getByRole("link", { name: "Start the Space Trip" }).click();
    await expect(page).toHaveURL(/\/en\/space-trip\//);
  });
});
