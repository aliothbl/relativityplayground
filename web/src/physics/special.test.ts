/** Reference cases from the product spec, readable failures for the TypeScript mirror. */
import { describe, expect, it } from "vitest";
import { lightYearsToMeters, secondsToYears, LIGHT_YEAR } from "./constants";
import {
  aberrationAngle,
  contractedLength,
  dilatedTime,
  dopplerFactor,
  lorentzFactor,
  observedWavelength,
  PhysicsInputError,
  tripTimes,
  twinAges,
} from "./special";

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

describe("visual effects (v0.3)", () => {
  const PI = Math.PI;
  it("Proxima ruler: 4.24 ly at 99% reads 0.60 ly", () => {
    expect(contractedLength(4.24, { beta: 0.99 }).toFixed(2)).toBe("0.60");
  });
  it("contraction stays exact at gap 1e-6", () => {
    const exact = 4.24 * Math.sqrt(1e-6 * (2 - 1e-6));
    expect(Math.abs(contractedLength(4.24, { gap: 1e-6 }) - exact) / exact).toBeLessThan(1e-12);
  });
  it("Sun-like 500 nm at 50%: 288.7 nm ahead, 866.0 nm behind", () => {
    expect(observedWavelength(500, 0, { beta: 0.5 }).toFixed(1)).toBe("288.7");
    expect(observedWavelength(500, PI, { beta: 0.5 }).toFixed(1)).toBe("866.0");
  });
  it("Doppler ahead × behind = 1, at 90° it is 1/gamma", () => {
    for (const gap of [1, 0.5, 1e-6, 1e-12]) {
      expect(dopplerFactor(0, { gap }) * dopplerFactor(PI, { gap })).toBeCloseTo(1, 10);
    }
    expect(dopplerFactor(PI / 2, { beta: 0.8 })).toBeCloseTo(0.6, 14);
  });
  it("aberration: fixed ends, side star at 99% appears 8.1° ahead", () => {
    for (const gap of [1, 1e-6, 1e-12]) {
      expect(aberrationAngle(0, { gap })).toBe(0);
      expect(aberrationAngle(PI, { gap })).toBe(PI);
    }
    expect(((aberrationAngle(PI / 2, { beta: 0.99 }) * 180) / PI).toFixed(1)).toBe("8.1");
  });
  it("aberration and Doppler describe the same light", () => {
    const b = 0.9;
    for (const theta of [0.2, 1, 2, 3]) {
      const seen = aberrationAngle(theta, { beta: b });
      const expected = lorentzFactor({ beta: b }) * (1 + b * Math.cos(theta));
      expect(dopplerFactor(seen, { beta: b }) / expected).toBeCloseTo(1, 12);
    }
  });
  it("rejects bad angles, lengths and wavelengths", () => {
    for (const theta of [-0.1, PI + 0.1, Number.NaN]) {
      expect(() => dopplerFactor(theta, { beta: 0.5 })).toThrow(PhysicsInputError);
      expect(() => aberrationAngle(theta, { beta: 0.5 })).toThrow(PhysicsInputError);
    }
    expect(() => contractedLength(-1, { beta: 0.5 })).toThrow(PhysicsInputError);
    expect(() => observedWavelength(0, 0, { beta: 0.5 })).toThrow(PhysicsInputError);
    expect(() => contractedLength(1, { gap: 0 })).toThrow(PhysicsInputError);
  });
});
