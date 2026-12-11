import { describe, expect, it } from "vitest";
import { formatNumber, formatPercent } from "./format";

describe("formatNumber", () => {
  it("groups thousands in English", () => {
    expect(formatNumber(2537000, "en")).toBe("2,537,000");
  });
  it("passes Intl options through", () => {
    expect(formatNumber(7.08881205, "en", { maximumFractionDigits: 3 })).toBe("7.089");
  });
});

describe("formatPercent", () => {
  it("keeps the slider's top stop exact", () => {
    expect(formatPercent(0.999999, "en")).toBe("99.9999%");
  });
});
