import { expect, test } from "@playwright/test";

test("smoke: root redirects to /en/", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/en\/$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("smoke: no horizontal scroll at 360 px", async ({ page }) => {
  await page.goto("/en/");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test("smoke: theme toggle switches and persists across reload", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/en/");
  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-theme", "light");
  // Islands are inert until hydrated; on a real network that takes a moment.
  await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
  await page.getByTestId("theme-toggle").click();
  await expect(html).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(html).toHaveAttribute("data-theme", "dark");
  await expect(page.getByTestId("theme-toggle")).toHaveAttribute("data-state", "checked");
});

test("smoke: sets no cookies", async ({ page, context }) => {
  await page.goto("/en/");
  expect(await context.cookies()).toEqual([]);
});
