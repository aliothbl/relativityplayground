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
  it("never rounds an everyday speed down to 0%", () => {
    expect(formatPercent(490 / 3.6 / 299792458, "en")).toBe("0.0000454%");
    expect(formatPercent(1e-7, "en")).toBe("0.00001%");
    expect(formatPercent(192000 / 299792458, "en")).toBe("0.064%");
  });
  it("keeps fixed decimals from 1% up", () => {
    expect(formatPercent(0.5, "en")).toBe("50%");
    expect(formatPercent(0.01, "en")).toBe("1%");
  });
});
