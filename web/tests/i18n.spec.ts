import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { PUBLIC_LOCALES } from "../src/lib/locales";

const PAGES = ["", "space-trip/", "gravity-clocks/", "spacetime-fabric/", "about/"];
const ptPublic = PUBLIC_LOCALES.includes("pt");

async function open(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
}

const scrollWidth = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth);

test.describe("i18n: Portuguese", () => {
  test("pt-pages: every page builds in Portuguese, noindex and out of hreflang while pt is not public", async ({
    page,
    request,
  }) => {
    test.skip(ptPublic, "pt is public: covered by pt-public (SPEC i18n-pt-review)");
    for (const p of PAGES) {
      await open(page, `/pt/${p}`);
      await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
      await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute("content", "pt_BR");
      await expect(page.locator('link[rel="manifest"]')).toHaveAttribute("href", "/pt/manifest.webmanifest");
      await expect(page.locator('link[rel="alternate"]')).toHaveCount(0);
      // The English page of the same path has no hreflang and stays indexable.
      await open(page, `/en/${p}`);
      await expect(page.locator('link[rel="alternate"][hreflang="pt-BR"]')).toHaveCount(0);
      await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
    }
    await open(page, "/pt/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Quão rápido você precisaria ir para pular um aniversário?",
    );
    const manifest = (await (await request.get("/pt/manifest.webmanifest")).json()) as {
      start_url: string;
      lang: string;
      description: string;
    };
    expect(manifest.start_url).toBe("/pt/");
    expect(manifest.lang).toBe("pt-BR");
    expect(manifest.description).not.toBe(
      ((await (await request.get("/en/manifest.webmanifest")).json()) as { description: string }).description,
    );
    expect((await request.get("/og/pt/space-trip.png")).status()).toBe(200);
  });

  test("switcher combo: keeps path and query, remembers the choice without a cookie; root picks only public locales", async ({
    page,
    context,
  }) => {
    // Visitors on English pages see no switcher while English is the only public locale.
    await open(page, "/en/");
    await expect(page.getByTestId("language-switcher")).toHaveCount(ptPublic ? 1 : 0);

    const query = "?v=1&d=mars&g=0.1&rt=1&ta=30&wa=30&see=colors&look=back";
    await open(page, `/pt/space-trip/${query}`);
    await expect(page.getByTestId("space-trip")).toHaveAttribute("data-loaded", "true");
    await page.getByTestId("language-select").selectOption("en");
    await expect.poll(() => new URL(page.url()).pathname + new URL(page.url()).search).toBe(`/en/space-trip/${query}`);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByTestId("summary-destination")).toHaveText("Mars");
    expect(await page.evaluate(() => localStorage.getItem("locale"))).toBe("en");
    expect(await context.cookies()).toEqual([]);

    // Root: a remembered non-public locale and a Portuguese browser still land on English.
    await page.evaluate(() => localStorage.setItem("locale", "pt"));
    await page.goto("/");
    await expect(page).toHaveURL(ptPublic ? /\/pt\/$/ : /\/en\/$/);
  });

  test("combo: a labelled select with the current language; keyboard choice keeps page and scenario; no axe violations", async ({
    page,
    context,
  }) => {
    const query = "?v=1&d=moon&g=0.5&see=contraction&look=fwd";
    await open(page, `/pt/space-trip/${query}`);
    await expect(page.getByTestId("space-trip")).toHaveAttribute("data-loaded", "true");
    const select = page.getByRole("combobox", { name: "Idioma" });
    await expect(select).toHaveValue("pt");
    await expect(select.locator("option")).toHaveText(["English", "Português", "Español"]);
    const { violations } = await new AxeBuilder({ page }).include('[data-testid="language-switcher"]').analyze();
    expect(violations.map((v) => v.id)).toEqual([]);
    // Keyboard: focus the select and pick English with the arrow key.
    await select.focus();
    await page.keyboard.press("ArrowUp");
    await expect.poll(() => new URL(page.url()).pathname + new URL(page.url()).search).toBe(`/en/space-trip/${query}`);
    await expect(page.getByTestId("summary-destination")).toHaveText("Moon");
    expect(await page.evaluate(() => localStorage.getItem("locale"))).toBe("en");
    expect(await context.cookies()).toEqual([]);
  });

  test("switcher: root sends a remembered or matching-language visitor to a public locale", async ({ browser }) => {
    // Simulate pt being public on the root page only (the detection script reads the list).
    const run = async (languages: string[], remembered: string | null) => {
      const context = await browser.newContext({ locale: languages[0] ?? "en" });
      await context.addInitScript(
        ([langs, saved]) => {
          Object.defineProperty(navigator, "languages", { get: () => langs, configurable: true });
          if (saved) localStorage.setItem("locale", saved);
        },
        [languages, remembered] as const,
      );
      await context.route(/\/$/, async (route) => {
        const url = new URL(route.request().url());
        if (url.pathname !== "/") return route.continue();
        const res = await route.fetch();
        const body = (await res.text()).replace(/const locales = \[[^\]]*\];/, 'const locales = ["en","pt"];');
        await route.fulfill({ response: res, body });
      });
      const page = await context.newPage();
      await page.goto("/");
      await page.waitForURL(/\/(en|pt)\/$/);
      const path = new URL(page.url()).pathname;
      await context.close();
      return path;
    };
    expect(await run(["pt-BR", "en"], null)).toBe("/pt/");
    expect(await run(["fr-FR", "pt"], null)).toBe("/pt/");
    expect(await run(["de-DE"], null)).toBe("/en/");
    expect(await run(["pt-BR"], "en")).toBe("/en/");
  });

  test("pt-public: pt is indexable, linked by hreflang on every page, offered in the combo and picked at the root", async ({
    page,
    browser,
  }) => {
    test.skip(!ptPublic, "pt not public yet");
    for (const p of PAGES) {
      for (const l of ["en", "pt"] as const) {
        await open(page, `/${l}/${p}`);
        await expect(page.locator('meta[name="robots"]'), `/${l}/${p}`).toHaveCount(0);
        await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute(
          "href",
          `https://relativityplayground.com/en/${p}`,
        );
        await expect(page.locator('link[rel="alternate"][hreflang="pt-BR"]')).toHaveAttribute(
          "href",
          `https://relativityplayground.com/pt/${p}`,
        );
        await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute(
          "href",
          "https://relativityplayground.com/",
        );
      }
    }
    await open(page, "/en/");
    await expect(page.getByRole("combobox", { name: "Language" }).locator("option")).toHaveText([
      "English",
      "Português",
      "Español",
    ]);
    // Root, unmodified: a Portuguese browser lands on /pt/, others on /en/.
    for (const [langs, want] of [
      [["pt-BR", "en"], "/pt/"],
      [["de-DE"], "/en/"],
    ] as const) {
      const context = await browser.newContext({ locale: langs[0] });
      await context.addInitScript((l) => {
        Object.defineProperty(navigator, "languages", { get: () => l, configurable: true });
      }, [...langs]);
      const p = await context.newPage();
      await p.goto("/");
      await p.waitForURL(/\/(en|pt)\/$/);
      expect(new URL(p.url()).pathname).toBe(want);
      await context.close();
    }
  });

  test("pt-format: decimal commas in results, Why? Math and the diagram; no horizontal scroll at 360 px", async ({
    page,
  }) => {
    await open(page, "/pt/space-trip/?v=1&d=proxima&g=0.01&rt=1&ta=20&wa=20&see=diagram");
    await expect(page.getByTestId("space-trip")).toHaveAttribute("data-loaded", "true");
    await expect(page.getByTestId("result-earth")).toHaveText("8,57 anos");
    await expect(page.getByTestId("result-traveler")).toHaveText("1,21 ano");
    await expect(page.getByTestId("diagram-earth-label")).toContainText("8,57 anos");
    await page.getByTestId("why-button").click();
    await page.getByTestId("why-tab-math").click();
    await expect(page.getByTestId("math-steps")).toHaveAttribute("data-ready", "true");
    const math = (await page.getByTestId("math-steps").textContent()) ?? "";
    expect(math).toMatch(/\d,\d/);
    expect(math).not.toMatch(/\d\.\d/);
    await page.keyboard.press("Escape");

    for (const p of PAGES) {
      await open(page, `/pt/${p}`);
      expect(await scrollWidth(page), `/pt/${p}`).toBeLessThanOrEqual(360);
    }
  });
});

test.describe("i18n: Spanish", () => {
  const esPublic = PUBLIC_LOCALES.includes("es");

  test("es-pages: every page builds in Spanish (parity guard green), noindex and out of hreflang while es is not public", async ({
    page,
    request,
  }) => {
    test.skip(esPublic, "es is public: covered by es-public");
    for (const p of PAGES) {
      await open(page, `/es/${p}`);
      await expect(page.locator("html")).toHaveAttribute("lang", "es");
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
      await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute("content", "es_ES");
      await expect(page.locator('link[rel="manifest"]')).toHaveAttribute("href", "/es/manifest.webmanifest");
      await expect(page.locator('link[rel="alternate"]')).toHaveCount(0);
      expect(await scrollWidth(page), `/es/${p}`).toBeLessThanOrEqual(360);
      // Public pages never point at the non-public locale.
      await open(page, `/en/${p}`);
      await expect(page.locator('link[rel="alternate"][hreflang="es"]')).toHaveCount(0);
      await expect(page.locator('#language-select option[value="es"]')).toHaveCount(0);
    }
    await open(page, "/es/");
    await expect(page.locator("#language-select")).toHaveValue("es");
    await expect(page.getByRole("heading", { level: 1 })).not.toHaveText(/How fast/);
    const manifest = (await (await request.get("/es/manifest.webmanifest")).json()) as { start_url: string; lang: string };
    expect(manifest).toMatchObject({ start_url: "/es/", lang: "es" });
    expect((await request.get("/og/es/space-trip.png")).status()).toBe(200);
    // Decimal commas in Spanish too.
    await open(page, "/es/space-trip/?v=1&d=proxima&g=0.01&rt=1&ta=20&wa=20");
    await expect(page.getByTestId("result-earth")).toHaveText(/^8,57 /);
  });

  // Defined only once es is public: before that `--grep es-public` finds no test and fails, so the
  // SPEC criterion cannot pass on a skip (a skipped test counts as a pass).
  if (esPublic) test("es-public: es is indexable, linked by hreflang, offered in the combo and picked at the root", async ({
    page,
    browser,
  }) => {
    for (const p of PAGES) {
      await open(page, `/es/${p}`);
      await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
      await expect(page.locator('link[rel="alternate"][hreflang="es"]')).toHaveAttribute(
        "href",
        `https://relativityplayground.com/es/${p}`,
      );
      await open(page, `/en/${p}`);
      await expect(page.locator('link[rel="alternate"][hreflang="es"]')).toHaveAttribute(
        "href",
        `https://relativityplayground.com/es/${p}`,
      );
    }
    await open(page, "/en/");
    await expect(page.locator('#language-select option[value="es"]')).toHaveText("Español");
    const context = await browser.newContext({ locale: "es-MX" });
    await context.addInitScript(() => {
      Object.defineProperty(navigator, "languages", { get: () => ["es-MX", "en"], configurable: true });
    });
    const p = await context.newPage();
    await p.goto("/");
    await p.waitForURL(/\/(en|pt|es)\/$/);
    expect(new URL(p.url()).pathname).toBe("/es/");
    await context.close();
  });
});
