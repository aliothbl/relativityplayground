/** Reference cases from the product spec, readable failures for the TypeScript mirror. */
import { describe, expect, it } from "vitest";
import { lightYearsToMeters, secondsToYears, LIGHT_YEAR } from "./constants";
import { dilatedTime, lorentzFactor, PhysicsInputError, tripTimes, twinAges } from "./special";

const PROXIMA = lightYearsToMeters(4.24);
const years = secondsToYears;

describe("reference cases", () => {
  it("gamma at 99% of c is about 7.089", () => {
    expect(lorentzFactor({ beta: 0.99 })).toBeCloseTo(7.0888120500833, 12);
  });
  it("Proxima at 50%: Earth 8.48 y, traveler 7.34 y", () => {
    const t = tripTimes(PROXIMA, { beta: 0.5 });
    expect(years(t.earth)).toBeCloseTo(8.48, 12);
    expect(years(t.traveler).toFixed(2)).toBe("7.34");
  });
  it("Proxima at 99%: Earth 4.28 y, traveler 0.60 y", () => {
    const t = tripTimes(PROXIMA, { beta: 0.99 });
    expect(years(t.earth).toFixed(2)).toBe("4.28");
    expect(years(t.traveler).toFixed(2)).toBe("0.60");
  });
  it("muon at 99.8%: gamma 15.8, lives about 35 µs", () => {
    expect(lorentzFactor({ beta: 0.998 }).toFixed(1)).toBe("15.8");
    expect(dilatedTime(2.2e-6, { beta: 0.998 })).toBeCloseTo(34.8e-6, 7);
  });
  it("slider top stop (99.9999%) uses the gap form", () => {
    expect(lorentzFactor({ gap: 1e-6 }).toFixed(1)).toBe("707.1");
  });
  it("twin paradox: the traveler comes back younger", () => {
    const a = twinAges(PROXIMA, { beta: 0.99 });
    expect(a.traveler.toFixed(1)).toBe("21.2");
    expect(a.stayAtHome).toBeGreaterThan(a.traveler);
  });
  it("light-year is IAU exact", () => {
    expect(LIGHT_YEAR).toBe(9_460_730_472_580_800);
  });
});

describe("input validation", () => {
  it.each([{ beta: 1 }, { beta: -0.1 }, { beta: Number.NaN }, { gap: 0 }, { gap: 1.5 }])(
    "rejects %o",
    (speed) => expect(() => lorentzFactor(speed)).toThrow(PhysicsInputError),
  );
  it("rejects zero speed and negative distance for a trip", () => {
    expect(() => tripTimes(PROXIMA, { beta: 0 })).toThrow(/above zero/);
    expect(() => tripTimes(-1, { beta: 0.5 })).toThrow(/distance/);
  });
});
