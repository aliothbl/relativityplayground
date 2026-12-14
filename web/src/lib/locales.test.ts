import { describe, expect, it } from "vitest";
import { isLocale, localeHref, localeStaticPaths, localizedPath, pickLocale, switcherLocales } from "./locales";

describe("locales", () => {
  it("recognises only built locales", () => {
    expect(isLocale("en")).toBe(true);
    expect(isLocale("pt")).toBe(true);
    expect(isLocale("es")).toBe(true);
    expect(isLocale("fr")).toBe(false);
    expect(isLocale(undefined)).toBe(false);
  });

  it("keeps English unprefixed and swaps only a leading locale segment", () => {
    expect(localizedPath("/space-trip/", "pt")).toBe("/pt/space-trip/");
    expect(localizedPath("/space-trip/", "en")).toBe("/space-trip/");
    expect(localizedPath("/pt/space-trip/", "es")).toBe("/es/space-trip/");
    expect(localizedPath("/pt/", "en")).toBe("/");
    expect(localizedPath("/es", "en")).toBe("/");
    expect(localizedPath("/", "es")).toBe("/es/");
    expect(localizedPath("/pt/about/pt/", "en")).toBe("/about/pt/");
    // legacy /en/ paths map to the new scheme
    expect(localizedPath("/en/space-trip/", "pt")).toBe("/pt/space-trip/");
    expect(localizedPath("/en/about/", "en")).toBe("/about/");
    // a two-letter first segment that is not a locale stays
    expect(localizedPath("/og/x/", "pt")).toBe("/pt/og/x/");
  });

  it("builds hrefs and static paths with English at the root", () => {
    expect(localeHref("en")).toBe("/");
    expect(localeHref("en", "/about/")).toBe("/about/");
    expect(localeHref("es", "/about/")).toBe("/es/about/");
    expect(localeStaticPaths()).toEqual([
      { params: { locale: undefined }, props: { locale: "en" } },
      { params: { locale: "pt" }, props: { locale: "pt" } },
      { params: { locale: "es" }, props: { locale: "es" } },
    ]);
  });

  it("offers public locales plus the current one", () => {
    expect(switcherLocales("en")).toEqual(["en", "pt", "es"]);
    expect(switcherLocales("pt")).toEqual(["en", "pt", "es"]);
    expect(switcherLocales("es")).toEqual(["en", "pt", "es"]);
  });

  it("picks remembered public locale, then browser language, then English", () => {
    const pub = ["en", "pt"];
    expect(pickLocale("pt", ["en-US"], pub)).toBe("pt");
    expect(pickLocale(null, ["fr-FR", "pt-BR", "en"], pub)).toBe("pt");
    expect(pickLocale(null, ["fr"], pub)).toBe("en");
    expect(pickLocale("xx", ["PT-pt"], pub)).toBe("pt");
    // a non-public locale is never chosen, remembered or not
    expect(pickLocale("pt", ["pt-BR"], ["en"])).toBe("en");
  });
});
