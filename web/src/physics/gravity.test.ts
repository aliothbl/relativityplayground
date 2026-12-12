import { describe, expect, it } from "vitest";
import {
  EARTH_MASS,
  EARTH_RADIUS,
  SPEED_OF_LIGHT,
  SUN_MASS,
} from "./constants";
import { clockRate, schwarzschildRadius } from "./curvature";
import {
  circularOrbitSpeed,
  driftPerDay,
  GPS_ORBIT_RADIUS,
  gpsDrift,
  orbitClockRate,
  weakFieldTerms,
} from "./gravity";
import { PhysicsInputError } from "./special";

const HOLE = { mass: 10 * SUN_MASS };
const RS = schwarzschildRadius(HOLE.mass);
const EARTH = { mass: EARTH_MASS };
const ISS = EARTH_RADIUS + 420e3;

describe("gravity reference cases", () => {
  it("GPS: +45.7 gravity, −7.2 speed, +38.4 net µs/day, 11.5 km/day; parts sum to net", () => {
    const d = gpsDrift();
    expect(d.gravity.toFixed(1)).toBe("45.7");
    expect(d.speed.toFixed(1)).toBe("-7.2");
    expect(d.net.toFixed(1)).toBe("38.4");
    expect(d.gravity + d.speed).toBeCloseTo(d.net, 12);
    expect((d.positionError / 1e3).toFixed(1)).toBe("11.5");
  });

  it("orbit speeds: ISS 7.66 km/s, GPS 3.87 km/s", () => {
    expect((circularOrbitSpeed(ISS, EARTH) / 1e3).toFixed(2)).toBe("7.66");
    expect((circularOrbitSpeed(GPS_ORBIT_RADIUS, EARTH) / 1e3).toFixed(2)).toBe(
      "3.87",
    );
  });

  it("against sea level, speed wins on the ISS and gravity wins on GPS", () => {
    const ground = weakFieldTerms(EARTH_RADIUS, 0, EARTH).total;
    const at = (r: number) =>
      weakFieldTerms(r, circularOrbitSpeed(r, EARTH), EARTH).total;
    expect(at(ISS)).toBeLessThan(ground);
    expect(at(GPS_ORBIT_RADIUS)).toBeGreaterThan(ground);
  });

  it("an orbiting clock is slower than a static one at the same r, both in (0, 1]", () => {
    for (const m of [1.6, 3, 10, 1e6]) {
      const orbit = orbitClockRate(m * RS, HOLE);
      expect(orbit).toBeGreaterThan(0);
      expect(orbit).toBeLessThanOrEqual(clockRate(m * RS, HOLE));
    }
  });

  it("drift per day: signs and units", () => {
    expect(driftPerDay(1, 1)).toBe(0);
    expect(driftPerDay(1, 1 - 1e-9) / 86400e-9).toBeCloseTo(1, 6);
    expect(driftPerDay(1 - 1e-9, 1)).toBeLessThan(0);
  });
});

describe("gravity input errors", () => {
  it.each([RS, 1.2 * RS, 1.5 * RS])(
    "no circular orbit at r = %f (inside the photon sphere)",
    (r) => {
      expect(() => orbitClockRate(r, HOLE)).toThrow(/photon sphere/);
    },
  );
  it.each([0, -1, Infinity, NaN, 0.5 * RS])("rejects r = %f", (r) => {
    expect(() => circularOrbitSpeed(r, HOLE)).toThrow(PhysicsInputError);
    expect(() => weakFieldTerms(r, 0, HOLE)).toThrow(PhysicsInputError);
  });
  it.each([-1, SPEED_OF_LIGHT, Infinity, NaN])("rejects v = %f", (v) => {
    expect(() => weakFieldTerms(EARTH_RADIUS, v, EARTH)).toThrow(
      PhysicsInputError,
    );
  });
  it.each([0, -0.5, 1.5, NaN])("rejects rate %f", (rate) => {
    expect(() => driftPerDay(rate, 1)).toThrow(PhysicsInputError);
  });
});
