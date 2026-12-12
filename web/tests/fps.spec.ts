import { expect, type Page, test } from "@playwright/test";
import { measureFps, recordAttribute } from "./fps";

async function openTrip(page: Page, query: string) {
  await page.goto(`/en/space-trip/${query}`);
  await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
  await expect(page.getByTestId("space-trip")).toHaveAttribute(
    "data-loaded",
    "true",
  );
}

test.describe("frame rate (×4 CPU throttling)", () => {
  test("contraction: the shrink animation holds 55+ fps", async ({ page }) => {
    await openTrip(page, "?v=1&d=proxima&g=0.5&see=contraction");
    await page.getByTestId("contraction").scrollIntoViewIfNeeded();
    // Warm the lazy Motion chunk so the measurement times animation, not loading.
    await page.getByTestId("stop-ninety").click();
    await expect(page.getByTestId("contraction")).toHaveAttribute(
      "data-shown",
      /^0\.43/,
    );
    const stops = [
      "stop-ninety-nine",
      "stop-half",
      "stop-four-nines",
      "stop-ninety",
    ];
    const seen = await recordAttribute(
      page,
      "contraction",
      "data-shown",
      async () => {
        const { median, frames } = await measureFps(page, async () => {
          for (const id of stops) {
            await page.getByTestId(id).click();
            await page.waitForTimeout(600);
          }
        });
        console.log(
          `contraction: median ${median.toFixed(1)} fps over ${frames} frames`,
        );
        expect(median).toBeGreaterThanOrEqual(55);
      },
      0,
    );
    // It really animated: many in-between values, not four jumps.
    expect(seen.length).toBeGreaterThan(stops.length * 4);
  });

  test("contraction: reduced motion jumps straight to the end state", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openTrip(page, "?v=1&d=proxima&g=0.5&see=contraction");
    const view = page.getByTestId("contraction");
    const seen = await recordAttribute(page, "contraction", "data-shown", () =>
      page.getByTestId("stop-ninety-nine").click(),
    );
    expect(seen).toHaveLength(2);
    expect(seen[1]).toBe(await view.getAttribute("data-factor"));
  });
});
