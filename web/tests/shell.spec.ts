import { expect, type Page, test } from "@playwright/test";
import { DONATE_URL } from "../src/lib/donate";

const PAGES = ["/", "/space-trip/", "/spacetime-fabric/", "/about/"];

async function open(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
}

const meta = (page: Page, key: string) =>
  page.locator(`meta[property="${key}"], meta[name="${key}"]`).first().getAttribute("content");

test.describe("site shell", () => {
  test("about: the page renders and links to GitHub issues, reachable from the footer", async ({ page }) => {
    await open(page, "/");
    await page.getByTestId("footer-about").click();
    await expect(page).toHaveURL(/:\/\/[^/]+\/about\/$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("About Relativity Playground");
    await expect(page.getByTestId("about-issues")).toHaveAttribute(
      "href",
      "https://github.com/aliothbl/relativityplayground/issues",
    );
    await expect(page.getByTestId("about-library")).toHaveAttribute("href", /aliothbl\.github\.io\/relativityplayground/);
  });

  test("donate: plain Ko-fi links in every footer and on the results card, new tab, no dialog", async ({
    page,
    context,
  }) => {
    for (const path of PAGES) {
      await open(page, path);
      const link = page.getByTestId("footer-donate");
      await expect(link).toHaveAttribute("href", DONATE_URL);
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", /noopener/);
      await expect(link).toHaveAccessibleName(/Ko-fi.*opens in a new tab/);
    }
    await open(page, "/space-trip/");
    const card = page.getByTestId("results").getByTestId("results-donate");
    await expect(card).toHaveAttribute("href", DONATE_URL);
    await expect(card).toHaveAttribute("target", "_blank");
    // Clicking opens a new tab (never a popup/dialog on the page) and the page itself stays put.
    await context.route("https://ko-fi.com/**", (r) => r.fulfill({ status: 200, body: "ko-fi" }));
    const path = new URL(page.url()).pathname;
    const [tab] = await Promise.all([context.waitForEvent("page"), card.click()]);
    await tab.waitForLoadState();
    expect(tab.url()).toBe(DONATE_URL);
    // The page itself stays put (its query may still be normalized by replaceState).
    expect(new URL(page.url()).pathname).toBe(path);
    await expect(page.getByRole("dialog")).toHaveCount(0);
    expect(await context.cookies()).toEqual([]);
  });

  // Runs only against a deployed site (BASE_URL). Ko-fi answers automated clients with a bot
  // challenge (403 "Just a moment…"), so the test checks our side: the deployed links point to the
  // configured page and open a new tab; the owner confirms the Ko-fi page opens in a real browser.
  test("donate-live: the deployed footer and results card link to the Ko-fi page in a new tab", async ({
    page,
  }) => {
    test.skip(!process.env["BASE_URL"], "needs BASE_URL (a deployed site)");
    for (const path of PAGES) {
      await open(page, path);
      await expect(page.getByTestId("footer-donate")).toHaveAttribute("href", DONATE_URL);
      await expect(page.getByTestId("footer-donate")).toHaveAttribute("target", "_blank");
    }
    await open(page, "/space-trip/");
    await expect(page.getByTestId("results-donate")).toHaveAttribute("href", DONATE_URL);
    await expect(page.getByTestId("results-donate")).toHaveAttribute("target", "_blank");
  });

  test("share: copies a URL that restores the same scenario", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    // Force the copy path (the share sheet cannot be driven from a test).
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "share", { value: undefined, configurable: true });
    });
    await open(page, "/spacetime-fabric/?v=1&o=sun&l=marble&ld=0.5&lf=1.2");
    await page.getByTestId("share").click();
    await expect(page.getByTestId("share-status")).toHaveText("Link copied");
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    // The page may still be normalizing its query (replaceState after hydration): compare the
    // page itself; the restore below checks the scenario.
    expect(new URL(copied).pathname).toBe(new URL(page.url()).pathname);
    const other = await context.newPage();
    await open(other, copied);
    await expect(other.getByTestId("launch")).toHaveAttribute("data-kind", "marble");
    await expect(other.getByTestId("launch-speed")).toHaveText("Marble speed: 1.2 × Newton's circular speed");
  });

  test("og-meta: every page has og:title, og:description and a 1200×630 og:image", async ({ page, request }) => {
    for (const path of PAGES) {
      await page.goto(path);
      expect(await meta(page, "og:title"), path).toBeTruthy();
      expect(await meta(page, "og:description"), path).toBeTruthy();
      expect(await meta(page, "og:image:width"), path).toBe("1200");
      expect(await meta(page, "og:image:height"), path).toBe("630");
      expect(await meta(page, "twitter:card"), path).toBe("summary_large_image");
      const image = new URL((await meta(page, "og:image")) ?? "");
      expect(image.origin, path).toBe("https://relativityplayground.com");
      // Fetch the built image from this server and read its PNG header.
      const res = await request.get(image.pathname);
      expect(res.status(), path).toBe(200);
      expect(res.headers()["content-type"], path).toContain("image/png");
      const png = await res.body();
      expect([png.readUInt32BE(16), png.readUInt32BE(20)], path).toEqual([1200, 630]);
    }
  });

  test("offline: after one visit, reloading / works without a network", async ({ page, context }) => {
    await open(page, "/");
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true);
    await context.setOffline(true);
    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("How fast would you need to go to skip a birthday?");
    await page.goto("/about/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("About Relativity Playground");
    await context.setOffline(false);
  });

  test("manifest: the app is installable (manifest with icons)", async ({ request }) => {
    const res = await request.get("/manifest.webmanifest");
    expect(res.status()).toBe(200);
    const manifest = (await res.json()) as { name: string; start_url: string; icons: { sizes: string }[] };
    expect(manifest.name).toBe("Relativity Playground");
    expect(manifest.start_url).toBe("/");
    expect(manifest.icons.map((i) => i.sizes)).toEqual(expect.arrayContaining(["192x192", "512x512"]));
  });
});
