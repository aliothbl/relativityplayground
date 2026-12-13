import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parityErrors, placeholders } from "../../scripts/i18n-parity.mjs";
import { LOCALES } from "../lib/locales";

const load = (l: string) =>
  JSON.parse(readFileSync(new URL(`./${l}.json`, import.meta.url), "utf8")) as Record<string, string>;

describe("i18n parity", () => {
  it("finds placeholders with repeats", () => {
    expect(placeholders("{b} and {a}, {a}")).toEqual(["a", "a", "b"]);
  });

  it("reports missing, extra, mismatched and empty messages", () => {
    const en = { $schema: "x", a: "Hi {name}", b: "Bye", c: "{n} days" };
    const xx = { $schema: "x", a: "Olá {nome}", c: "", d: "extra" };
    expect(parityErrors(en, xx, "xx")).toEqual([
      "xx: missing key b",
      "xx: extra key d",
      "xx: a placeholders {name} ≠ {nome}",
      "xx: c placeholders {n} ≠ {}",
      "xx: c is empty",
    ]);
  });

  it("every built locale is in parity with en.json", () => {
    const en = load("en");
    for (const l of LOCALES) expect(parityErrors(en, load(l), l)).toEqual([]);
  });
});
