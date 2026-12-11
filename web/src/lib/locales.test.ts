import { expect, it } from "vitest";
import { isLocale } from "./locales";

it("recognises only built locales", () => {
  expect(isLocale("en")).toBe(true);
  expect(isLocale("pt")).toBe(false);
  expect(isLocale(undefined)).toBe(false);
});
