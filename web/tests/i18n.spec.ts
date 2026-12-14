import AxeBuilder from "@axe-core/playwright";
import { type Browser, expect, type Page, test } from "@playwright/test";
import { PUBLIC_LOCALES } from "../src/lib/locales";

const PAGES = ["", "space-trip/", "gravity-clocks/", "spacetime-fabric/", "about/"];
const ptPublic = PUBLIC_LOCALES.includes("pt");
const SITE = "https://relativityplayground.com";
/** Path + query of the current page. */
const where = (page: Page) => new URL(page.url()).pathname + new URL(page.url()).search;

/** A browser context whose navigator.languages (and optionally a remembered locale) are set. */
async function visitor(browser: Browser, languages: string[], remembered: string | null = null) {
  const context = await browser.newContext({ locale: languages[0] ?? "en" });
  await context.addInitScript(
    ([langs, saved]) => {
      Object.defineProperty(navigator, "languages", { get: () => langs, configurable: true });
      if (saved) localStorage.setItem("locale", saved);
    },
    [languages, remembered] as const,
  );
  return context;
}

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
      await open(page, `/${p}`);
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
      ((await (await request.get("/manifest.webmanifest")).json()) as { description: string }).description,
    );
    expect((await request.get("/og/pt/space-trip.png")).status()).toBe(200);
  });

  test("switcher combo: keeps path and query, remembers the choice without a cookie; root picks only public locales", async ({
    page,
    context,
  }) => {
    // Visitors on English pages see no switcher while English is the only public locale.
    await open(page, "/");
    await expect(page.getByTestId("language-switcher")).toHaveCount(ptPublic ? 1 : 0);

    const query = "?v=1&d=mars&g=0.1&rt=1&ta=30&wa=30&see=colors&look=back";
    await open(page, `/pt/space-trip/${query}`);
    await expect(page.getByTestId("space-trip")).toHaveAttribute("data-loaded", "true");
    await page.getByTestId("language-select").selectOption("en");
    await expect.poll(() => new URL(page.url()).pathname + new URL(page.url()).search).toBe(`/space-trip/${query}`);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByTestId("summary-destination")).toHaveText("Mars");
    expect(await page.evaluate(() => localStorage.getItem("locale"))).toBe("en");
    expect(await context.cookies()).toEqual([]);

    // Root: a remembered public locale wins.
    await page.evaluate(() => localStorage.setItem("locale", "pt"));
    await page.goto("/");
    await expect(page).toHaveURL(ptPublic ? /\/pt\/$/ : /:\/\/[^/]+\/$/);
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
    await expect.poll(() => new URL(page.url()).pathname + new URL(page.url()).search).toBe(`/space-trip/${query}`);
    await expect(page.getByTestId("summary-destination")).toHaveText("Moon");
    expect(await page.evaluate(() => localStorage.getItem("locale"))).toBe("en");
    expect(await context.cookies()).toEqual([]);
  });

  test("root-detect: the root is the English home; a first-time pt/es browser goes to /pt/ or /es/, a remembered choice wins", async ({
    browser,
  }) => {
    test.setTimeout(120_000); // ten fresh browser contexts
    const land = async (languages: string[], remembered: string | null, path = "/") => {
      const context = await visitor(browser, languages, remembered);
      const page = await context.newPage();
      await page.goto(path);
      // Islands hydrate only on the page that stays: a redirect from the head script never gets here.
      // (Generous timeout: against a deployed site, BASE_URL, hydration waits on the network.)
      await expect(page.locator("astro-island[ssr]")).toHaveCount(0, { timeout: 20_000 });
      const at = where(page);
      await context.close();
      return at;
    };
    expect(await land(["pt-BR", "en"], null)).toBe("/pt/");
    expect(await land(["fr-FR", "pt"], null)).toBe("/pt/");
    expect(await land(["es-MX", "en"], null)).toBe("/es/");
    expect(await land(["de-DE"], null)).toBe("/");
    expect(await land(["en-US"], null)).toBe("/");
    // A remembered choice always wins, English included.
    expect(await land(["pt-BR"], "en")).toBe("/");
    expect(await land(["en-US"], "es")).toBe("/es/");
    expect(await land(["es-ES"], "pt")).toBe("/pt/");
    // The query is kept, and detection runs at the root only.
    expect(await land(["pt-BR"], null, "/?v=1")).toBe("/pt/?v=1");
    expect(await land(["pt-BR"], null, "/space-trip/")).toBe("/space-trip/");
  });

  test("pt-public: pt is indexable, linked by hreflang on every page, offered in the combo and picked at the root", async ({
    page,
  }) => {
    test.skip(!ptPublic, "pt not public yet");
    for (const p of PAGES) {
      for (const prefix of ["", "/pt"]) {
        await open(page, `${prefix}/${p}`);
        await expect(page.locator('meta[name="robots"]'), `${prefix}/${p}`).toHaveCount(0);
        await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute("href", `${SITE}/${p}`);
        await expect(page.locator('link[rel="alternate"][hreflang="pt-BR"]')).toHaveAttribute(
          "href",
          `https://relativityplayground.com/pt/${p}`,
        );
        await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute("href", `${SITE}/${p}`);
      }
    }
    await open(page, "/");
    await expect(page.getByRole("combobox", { name: "Language" }).locator("option")).toHaveText([
      "English",
      "Português",
      "Español",
    ]);
    // Root detection for Portuguese browsers: root-detect.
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
      await open(page, `/${p}`);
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
    test.setTimeout(120_000); // 10 pages; against BASE_URL each is a network load
    for (const p of PAGES) {
      await open(page, `/es/${p}`);
      await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
      await expect(page.locator('link[rel="alternate"][hreflang="es"]')).toHaveAttribute(
        "href",
        `https://relativityplayground.com/es/${p}`,
      );
      await open(page, `/${p}`);
      await expect(page.locator('link[rel="alternate"][hreflang="es"]')).toHaveAttribute(
        "href",
        `https://relativityplayground.com/es/${p}`,
      );
    }
    await open(page, "/");
    await expect(page.locator('#language-select option[value="es"]')).toHaveText("Español");
    const context = await visitor(browser, ["es-MX", "en"]);
    const p = await context.newPage();
    await p.goto("/");
    await p.waitForURL(/\/es\/$/);
    await context.close();
  });
});

test.describe("i18n: English unprefixed", () => {
  test("en-unprefixed: English at /<page>/ with canonical, og:url and hreflang there; /pt/ and /es/ unchanged; the combo keeps page and query", async ({
    page,
    request,
  }) => {
    test.setTimeout(120_000); // 15 pages + 5 redirect probes; against BASE_URL each is a network load
    for (const p of PAGES) {
      for (const [prefix, lang] of [["", "en"], ["/pt", "pt-BR"], ["/es", "es"]] as const) {
        const path = `${prefix}/${p}`;
        await open(page, path);
        await expect(page.locator("html"), path).toHaveAttribute("lang", lang);
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${SITE}${path}`);
        await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", `${SITE}${path}`);
        await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute("href", `${SITE}/${p}`);
        await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute("href", `${SITE}/${p}`);
        // No link anywhere still points at the old /en/ prefix.
        await expect(page.locator('a[href^="/en/"], a[href="/en"], link[href^="/en/"]'), path).toHaveCount(0);
      }
      // One URL per page: the old prefixed English page is not built; deployed (BASE_URL), the
      // public/_redirects rule 301s it to the unprefixed page with the query.
      const old = await request.get(`/en/${p}?v=1`, { maxRedirects: 0 });
      expect([301, 404], `/en/${p}`).toContain(old.status());
      if (old.status() === 301) expect(old.headers()["location"]).toMatch(new RegExp(`^(${SITE}|https?://[^/]+)?/${p}\\?v=1$`));
    }
    await open(page, "/");
    await expect(page.locator('link[rel="manifest"]')).toHaveAttribute("href", "/manifest.webmanifest");
    expect(((await (await request.get("/manifest.webmanifest")).json()) as { start_url: string }).start_url).toBe("/");
    await expect(page.getByTestId("footer-about")).toHaveAttribute("href", "/about/");

    // The combo across the three languages keeps the page and the scenario.
    const query = "?v=1&d=mars&g=0.1&rt=1&ta=30&wa=30&see=colors&look=back";
    await open(page, `/space-trip/${query}`);
    for (const [to, want] of [["es", "/es"], ["pt", "/pt"], ["en", ""]] as const) {
      await expect(page.getByTestId("space-trip")).toHaveAttribute("data-loaded", "true");
      await page.getByTestId("language-select").selectOption(to);
      await expect.poll(() => where(page)).toBe(`${want}/space-trip/${query}`);
      await expect(page.getByTestId("summary-destination")).toBeVisible();
    }
  });
});
