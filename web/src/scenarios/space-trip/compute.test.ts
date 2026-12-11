import { describe, expect, it } from "vitest";
import { JULIAN_YEAR, tripTimes, lightYearsToMeters } from "../../physics";
import { computeTrip, destinationMeters } from "./compute";
import { DEFAULT_STATE, decodeState } from "./state";

const years = (s: number) => s / JULIAN_YEAR;

describe("computeTrip", () => {
  it("Proxima at 99% one way: Earth ≈ 4.28 y, traveler ≈ 0.60 y", () => {
    const r = computeTrip({ ...DEFAULT_STATE, gap: 0.01 });
    expect(years(r.earthS).toFixed(2)).toBe("4.28");
    expect(years(r.travelerS).toFixed(2)).toBe("0.60");
    expect(r.gamma.toFixed(3)).toBe("7.089");
    expect(r.ages).toBeUndefined();
  });

  it("matches the physics module exactly for the same input", () => {
    const s = { ...DEFAULT_STATE, gap: 1e-6, roundTrip: true };
    const t = tripTimes(lightYearsToMeters(4.24), { gap: 1e-6 }, { roundTrip: true });
    const r = computeTrip(s);
    expect([r.earthS, r.travelerS, r.differenceS]).toEqual([t.earth, t.traveler, t.difference]);
  });

  it("twin mode reports both ages on arrival home", () => {
    const r = computeTrip({ ...DEFAULT_STATE, gap: 0.01, roundTrip: true });
    expect(r.ages?.twin).toBeCloseTo(20 + (2 * 4.24) / 0.99, 10);
    expect(r.ages?.traveler.toFixed(1)).toBe("21.2");
  });

  it("counts skipped birthdays when the gap is a year or more (one way: from the difference)", () => {
    const r = computeTrip({ ...DEFAULT_STATE, gap: 0.01 });
    expect(r.comparison).toEqual({ kind: "birthdays", count: Math.floor(years(r.differenceS)) });
  });

  it("round trips count birthdays from the whole-year ages shown (review 4.0 M-1)", () => {
    const r = computeTrip({
      ...DEFAULT_STATE,
      destination: { kind: "custom", value: 4.0095, unit: "ly" },
      gap: 0.01,
      roundTrip: true,
    });
    const shown = { traveler: Math.floor(r.ages?.traveler ?? 0), twin: Math.floor(r.ages?.twin ?? 0) };
    expect(shown).toEqual({ traveler: 21, twin: 28 });
    expect(Math.floor(years(r.differenceS))).toBe(6); // what the old rule said
    expect(r.comparison).toEqual({ kind: "birthdays", count: 7 });
  });

  it("reports a small lag when the difference is under a year", () => {
    const r = computeTrip({ ...DEFAULT_STATE, destination: { kind: "preset", id: "moon" }, gap: 0.5 });
    expect(r.comparison.kind).toBe("behind");
  });

  it("converts custom distances", () => {
    expect(destinationMeters({ kind: "custom", value: 1000, unit: "km" })).toBe(1e6);
    expect(destinationMeters({ kind: "custom", value: 4.24, unit: "ly" })).toBe(lightYearsToMeters(4.24));
  });
});

describe("decoded URLs never break the calculation (review C-1)", () => {
  it.each([
    "v=1&d=custom&dist=1e300&unit=ly&rt=1",
    "v=1&d=custom&dist=1e11&unit=ly&g=0.999999999&rt=1&ta=150&wa=150",
    "v=1&d=custom&dist=1e-300&unit=km&g=0.000001",
    "v=1&g=-1&d=moon",
  ])("%s → finite results", (qs) => {
    const r = computeTrip(decodeState(new URLSearchParams(qs)));
    for (const v of [r.earthS, r.travelerS, r.differenceS, r.gamma, r.ages?.traveler ?? 0, r.ages?.twin ?? 0]) {
      expect(Number.isFinite(v)).toBe(true);
    }
  });
});
