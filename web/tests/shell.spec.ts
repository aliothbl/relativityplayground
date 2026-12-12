import { expect, type Page, test } from "@playwright/test";

const PAGES = ["/en/", "/en/space-trip/", "/en/spacetime-fabric/", "/en/about/"];

async function open(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
}

const meta = (page: Page, key: string) =>
  page.locator(`meta[property="${key}"], meta[name="${key}"]`).first().getAttribute("content");

test.describe("site shell", () => {
  test("about: the page renders and links to GitHub issues, reachable from the footer", async ({ page }) => {
    await open(page, "/en/");
    await page.getByTestId("footer-about").click();
    await expect(page).toHaveURL(/\/en\/about\/$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("About Relativity Playground");
    await expect(page.getByTestId("about-issues")).toHaveAttribute(
      "href",
      "https://github.com/aliothbl/relativityplayground/issues",
    );
    await expect(page.getByTestId("about-library")).toHaveAttribute("href", /aliothbl\.github\.io\/relativityplayground/);
  });

  test("share: copies a URL that restores the same scenario", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    // Force the copy path (the share sheet cannot be driven from a test).
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "share", { value: undefined, configurable: true });
    });
    await open(page, "/en/spacetime-fabric/?v=1&o=sun&l=marble&ld=0.5&lf=1.2");
    await page.getByTestId("share").click();
    await expect(page.getByTestId("share-status")).toHaveText("Link copied");
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toBe(page.url());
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

  test("offline: after one visit, reloading /en/ works without a network", async ({ page, context }) => {
    await open(page, "/en/");
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true);
    await context.setOffline(true);
    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("How fast would you need to go to skip a birthday?");
    await page.goto("/en/about/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("About Relativity Playground");
    await context.setOffline(false);
  });

  test("manifest: the app is installable (manifest with icons)", async ({ request }) => {
    const res = await request.get("/manifest.webmanifest");
    expect(res.status()).toBe(200);
    const manifest = (await res.json()) as { name: string; start_url: string; icons: { sizes: string }[] };
    expect(manifest.name).toBe("Relativity Playground");
    expect(manifest.start_url).toBe("/en/");
    expect(manifest.icons.map((i) => i.sizes)).toEqual(expect.arrayContaining(["192x192", "512x512"]));
  });
});
