import { describe, expect, it } from "vitest";
import { isLocale, localizedPath, pickLocale, switcherLocales } from "./locales";

describe("locales", () => {
  it("recognises only built locales", () => {
    expect(isLocale("en")).toBe(true);
    expect(isLocale("pt")).toBe(true);
    expect(isLocale("es")).toBe(true);
    expect(isLocale("fr")).toBe(false);
    expect(isLocale(undefined)).toBe(false);
  });

  it("swaps only the leading locale segment", () => {
    expect(localizedPath("/en/space-trip/", "pt")).toBe("/pt/space-trip/");
    expect(localizedPath("/pt/", "en")).toBe("/en/");
    expect(localizedPath("/en", "pt")).toBe("/pt/");
    expect(localizedPath("/en/about/en/", "pt")).toBe("/pt/about/en/");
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
