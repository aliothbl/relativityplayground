import { describe, expect, it } from "vitest";
import { EARTH_MASS, EARTH_RADIUS, SUN_MASS, SUN_RADIUS } from "./constants";
import {
  buchdahlRadius,
  clockRate,
  curvatureGrid,
  escapeSpeed,
  flammHeight,
  flammSlope,
  lightBending,
  schwarzschildRadius,
  secondsLostPerYear,
} from "./curvature";
import { PhysicsInputError } from "./special";

const ARCSEC = Math.PI / (180 * 3600);
const earth = { mass: EARTH_MASS, radius: EARTH_RADIUS };
const sun = { mass: SUN_MASS, radius: SUN_RADIUS };
const neutron = { mass: 1.4 * SUN_MASS, radius: 12e3 };
const hole = { mass: 10 * SUN_MASS, radius: null };
const round = (x: number, digits: number) => Number(x.toFixed(digits));

describe("reference cases (docs/spacetime-fabric-spec.md)", () => {
  it("Earth r_s is about 8.87 mm, the Sun's about 2.95 km", () => {
    expect(round(schwarzschildRadius(EARTH_MASS) * 1e3, 2)).toBe(8.87);
    expect(round(schwarzschildRadius(SUN_MASS) / 1e3, 2)).toBe(2.95);
  });
  it("Earth's sea-level clock loses about 0.022 s per year, the Sun's surface about 67 s", () => {
    expect(round(secondsLostPerYear(EARTH_RADIUS, earth), 3)).toBe(0.022);
    expect(round(secondsLostPerYear(SUN_RADIUS, sun), 0)).toBe(67);
  });
  it("a 1.4-solar-mass, 12 km neutron star's surface clock runs at about 0.81", () => {
    expect(round(clockRate(12e3, neutron), 2)).toBe(0.81);
  });
  it("light grazing the Sun bends about 1.75 arcseconds", () => {
    expect(round(lightBending(SUN_RADIUS, { mass: SUN_MASS }) / ARCSEC, 2)).toBe(1.75);
  });
  it("Earth's escape speed is about 11.2 km/s", () => {
    expect(round(escapeSpeed(EARTH_RADIUS, { mass: EARTH_MASS }) / 1e3, 1)).toBe(11.2);
  });
  it.each([
    ["earth", earth],
    ["sun", sun],
    ["neutron star", neutron],
  ] as const)("%s: height, slope and clock rate are continuous at the surface", (_name, body) => {
    const R = body.radius;
    const below = R * (1 - Number.EPSILON);
    expect(Math.abs(flammHeight(below, body) / flammHeight(R, body) - 1)).toBeLessThan(1e-12);
    expect(Math.abs(flammSlope(below, body) / flammSlope(R, body) - 1)).toBeLessThan(1e-9);
    expect(Math.abs(clockRate(below, body) / clockRate(R, body) - 1)).toBeLessThan(1e-15);
  });
  it("a black hole's horizon: rate 0, height 0, vertical slope, escape speed c", () => {
    const rs = schwarzschildRadius(hole.mass);
    expect(clockRate(rs, hole)).toBe(0);
    expect(flammHeight(rs, hole)).toBe(0);
    expect(flammSlope(rs, hole)).toBe(Infinity);
    expect(escapeSpeed(rs, hole) / 299_792_458).toBeCloseTo(1, 14);
  });
});

describe("constants mirror Python", () => {
  it("uses CODATA 2018 G and IAU 2015 nominal values", () => {
    expect(SUN_RADIUS).toBe(6.957e8);
    expect(EARTH_RADIUS).toBe(6.3781e6);
    expect(SUN_MASS).toBe(1.3271244e20 / 6.6743e-11);
    expect(EARTH_MASS).toBe(3.986004e14 / 6.6743e-11);
    expect(buchdahlRadius(SUN_MASS)).toBe(1.125 * schwarzschildRadius(SUN_MASS));
  });
});

describe("input validation", () => {
  it("rejects bad masses and radii within Buchdahl's limit", () => {
    for (const bad of [0, -1, Infinity, NaN]) expect(() => schwarzschildRadius(bad)).toThrow(PhysicsInputError);
    expect(() => clockRate(1e5, { mass: SUN_MASS, radius: buchdahlRadius(SUN_MASS) })).toThrow(/Buchdahl/);
  });
  it("rejects r inside a horizon, negative r and non-positive b", () => {
    const rs = schwarzschildRadius(SUN_MASS);
    for (const fn of [flammHeight, flammSlope, clockRate, secondsLostPerYear]) {
      expect(() => fn(0.5 * rs, { mass: SUN_MASS })).toThrow(/Schwarzschild radius/);
    }
    expect(() => escapeSpeed(0.5 * rs, { mass: SUN_MASS })).toThrow(/Schwarzschild radius/);
    expect(() => clockRate(-1, sun)).toThrow(/r must be/);
    expect(() => lightBending(0, { mass: SUN_MASS })).toThrow(/b must/);
  });
});

/** Radii of a size×size square mesh spanning ±extent around the centre. */
function meshRadii(size: number, extent: number): Float64Array {
  const radii = new Float64Array(size * size);
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const x = -extent + (2 * extent * i) / (size - 1);
      const y = -extent + (2 * extent * j) / (size - 1);
      radii[j * size + i] = Math.hypot(x, y);
    }
  }
  return radii;
}

describe("curvatureGrid", () => {
  it("matches the scalar functions (to float32) inside and outside a body", () => {
    const radii = meshRadii(33, 4 * neutron.radius);
    const out = { height: new Float32Array(radii.length), rate: new Float32Array(radii.length) };
    curvatureGrid(radii, neutron, out);
    radii.forEach((r, i) => {
      expect(out.height[i]).toBe(Math.fround(flammHeight(r, neutron)));
      expect(out.rate[i]).toBe(Math.fround(clockRate(r, neutron)));
    });
  });

  it("marks points inside a black hole's horizon as NaN", () => {
    const rs = schwarzschildRadius(hole.mass);
    const radii = [0, 0.5 * rs, rs, 2 * rs];
    const out = { height: new Float32Array(4), rate: new Float32Array(4) };
    curvatureGrid(radii, hole, out);
    expect(Array.from(out.rate.slice(0, 2))).toEqual([NaN, NaN]);
    expect(out.rate[2]).toBe(0);
    expect(out.height[3]).toBe(Math.fround(flammHeight(2 * rs, hole)));
  });

  it("validates the body and the output size", () => {
    const out = { height: new Float32Array(1), rate: new Float32Array(1) };
    expect(() => curvatureGrid([1, 2], sun, out)).toThrow(/2 elements/);
    expect(() => curvatureGrid([1], { mass: -1 }, out)).toThrow(PhysicsInputError);
    expect(() => curvatureGrid([NaN], sun, out)).toThrow(/r must be/);
  });

  it("perf: a 128×128 mesh fits a 60 fps frame budget (16 ms)", () => {
    const radii = meshRadii(128, 3 * EARTH_RADIUS);
    const out = { height: new Float32Array(radii.length), rate: new Float32Array(radii.length) };
    for (let k = 0; k < 5; k++) curvatureGrid(radii, earth, out); // warm up the JIT
    let best = Infinity;
    for (let k = 0; k < 10; k++) {
      const t0 = performance.now();
      curvatureGrid(radii, earth, out);
      best = Math.min(best, performance.now() - t0);
    }
    expect(best).toBeLessThan(16);
  });
});
