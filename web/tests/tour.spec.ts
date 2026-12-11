import { expect, type Page, test } from "@playwright/test";

async function open(page: Page) {
  await page.goto("/en/space-trip/");
  await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
  await expect(page.getByTestId("space-trip")).toHaveAttribute("data-loaded", "true");
}

test.describe("tour", () => {
  test("tour: runs all 5 steps, ends in try your own and stays closed after reload", async ({ page }) => {
    await open(page);
    await expect(page.getByTestId("tour-offer")).toBeVisible();
    await page.getByTestId("tour-start").click();
    const tour = page.getByTestId("tour");
    const dest = page.getByTestId("summary-destination");
    const speed = page.getByTestId("summary-speed");

    await expect(tour).toHaveAttribute("data-step", "mars");
    await expect(page.getByTestId("tour-progress")).toHaveText("Step 1 of 5");
    await expect(dest).toHaveText("Mars");
    await expect(page.getByTestId("result-difference")).toContainText(/millisecond|microsecond/);

    await page.getByTestId("tour-next").click();
    await expect(tour).toHaveAttribute("data-step", "proxima-half");
    await expect(dest).toHaveText("Proxima Centauri");
    await expect(speed).toHaveText("50% of light speed");

    await page.getByTestId("tour-next").click();
    await expect(tour).toHaveAttribute("data-step", "proxima-99");
    await expect(speed).toHaveText("99% of light speed");

    await page.getByTestId("tour-next").click();
    await expect(tour).toHaveAttribute("data-step", "twins");
    await expect(page.getByTestId("twin-summary")).toHaveText("You are 21, your twin is 28.");

    // Back and forth keeps the scenario in step.
    await page.getByTestId("tour-back").click();
    await expect(tour).toHaveAttribute("data-step", "proxima-99");
    await expect(page.getByTestId("twin-ages")).toHaveCount(0);
    await page.getByTestId("tour-next").click();

    await page.getByTestId("tour-next").click();
    await expect(tour).toHaveAttribute("data-step", "your-turn");
    await expect(page.getByTestId("tour-progress")).toHaveText("Step 5 of 5");
    await expect(page.getByTestId("tour-next")).toHaveCount(0);
    await expect(page.getByTestId("tour-finish")).toHaveText("Try your own");
    await page.getByTestId("tour-finish").click();

    await expect(tour).toHaveCount(0);
    await expect(page.getByTestId("tour-offer")).toHaveCount(0);
    expect(await page.evaluate(() => localStorage.getItem("tourDone"))).toBe("true");
    await page.reload();
    await expect(page.getByTestId("space-trip")).toHaveAttribute("data-loaded", "true");
    await expect(page.getByTestId("tour-restart")).toBeVisible();
    await expect(page.getByTestId("tour-offer")).toHaveCount(0);
    await expect(tour).toHaveCount(0);
  });

  test("tour: dismissing the offer keeps it closed after reload; Start here reopens it", async ({ page }) => {
    await open(page);
    await page.getByTestId("tour-dismiss").click();
    await expect(page.getByTestId("tour-offer")).toHaveCount(0);
    await page.reload();
    await expect(page.getByTestId("tour-restart")).toBeVisible();
    await expect(page.getByTestId("tour-offer")).toHaveCount(0);
    await page.getByTestId("tour-restart").click();
    await expect(page.getByTestId("tour")).toHaveAttribute("data-step", "mars");
    await page.getByTestId("tour-close").click();
    await expect(page.getByTestId("tour")).toHaveCount(0);
  });

  test("tour: closing mid-tour also counts as dismissal", async ({ page }) => {
    await open(page);
    await page.getByTestId("tour-start").click();
    await page.getByTestId("tour-next").click();
    await page.getByTestId("tour-close").click();
    await page.reload();
    await expect(page.getByTestId("space-trip")).toHaveAttribute("data-loaded", "true");
    await expect(page.getByTestId("tour-restart")).toBeVisible();
    await expect(page.getByTestId("tour-offer")).toHaveCount(0);
  });
});
