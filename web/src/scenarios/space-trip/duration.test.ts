import { describe, expect, it } from "vitest";
import { JULIAN_YEAR } from "../../physics";
import { formatDuration, pickUnit } from "./duration";

describe("pickUnit", () => {
  it.each([
    [5e-6, "microsecond"],
    [0.02, "millisecond"],
    [30, "second"],
    [600, "minute"],
    [7200, "hour"],
    [3 * 86400, "day"],
    [2 * JULIAN_YEAR, "year"],
  ])("%d s → %s", (s, unit) => expect(pickUnit(s).unit).toBe(unit));
});

describe("formatDuration (en)", () => {
  it("formats years with 3 significant digits", () => {
    expect(formatDuration(4.2828 * JULIAN_YEAR, "en")).toBe("4.28 years");
  });
  it("uses compact long notation for huge spans", () => {
    expect(formatDuration(2_537_000 * JULIAN_YEAR, "en")).toBe("2.54 million years");
  });
  it("formats short spans in their own unit", () => {
    expect(formatDuration(90, "en")).toBe("1.5 minutes");
    expect(formatDuration(1.3, "en")).toBe("1.3 seconds");
  });
});

describe("unit boundaries (review)", () => {
  it.each([
    [1e-3, "millisecond"],
    [1, "second"],
    [60, "minute"],
    [3600, "hour"],
    [86400, "day"],
    [JULIAN_YEAR, "year"],
  ])("exactly %d s switches to %s", (s, unit) => expect(pickUnit(s).unit).toBe(unit));
});

describe("zero", () => {
  it("reads 0 seconds, not 0 microseconds", () => {
    expect(formatDuration(0, "en")).toBe("0 seconds");
  });
});
