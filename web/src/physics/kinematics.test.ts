/** Reference cases of docs/didactic-lab-spec.md (§ Physics and tests) on the TypeScript mirror. */
import { describe, expect, it } from "vitest";
import { LIGHT_YEAR, SPEED_OF_LIGHT as C, STANDARD_GRAVITY } from "./constants";
import {
  addVelocities,
  beaming,
  elevatorLightDrop,
  intervalClass,
  lightClock,
  lorentzEvent,
  newtonShortfall,
  orderCanFlip,
  simultaneityOffset,
  spacetimeInterval,
} from "./kinematics";
import { dopplerFactor, lorentzFactor, PhysicsInputError } from "./special";

const KMH = 1000 / 3600;

describe("kinematics: reference cases", () => {
  it.each([0, 1e-9, 0.1, 0.5, 0.8, 0.99, 0.999999, -0.7])(
    "light on a train at %f is exactly c",
    (v) => {
      expect(addVelocities(1, v)).toBe(1);
      expect(addVelocities(-1, v)).toBe(-1);
    },
  );

  it("0.8c ⊕ 0.5c ≈ 0.929c, not 1.3c", () => {
    expect(addVelocities(0.5, 0.8)).toBeCloseTo(1.3 / 1.4, 15);
    expect(Number(addVelocities(0.5, 0.8).toFixed(3))).toBe(0.929);
  });

  it("300 km/h ⊕ 100 km/h is Newton's 400 km/h within 1 nm/s", () => {
    const u = (100 * KMH) / C;
    const v = (300 * KMH) / C;
    expect(Math.abs(addVelocities(u, v) * C - 400 * KMH)).toBeLessThan(1e-9);
    const short = newtonShortfall(u, v) * C;
    expect(short).toBeGreaterThan(0);
    expect(short).toBeLessThan(1e-9);
  });

  it("light clock at 0.6c: gamma 1.25, the 3-4-5 triangle, 4 train ticks per 5", () => {
    const k = lightClock(1, { beta: 0.6 });
    expect(k.gamma).toBeCloseTo(1.25, 14);
    expect(k.observedTick / k.properTick).toBeCloseTo(1.25, 14);
    expect(k.travelLeg).toBeCloseTo(0.75, 14);
    expect(k.path).toBeCloseTo(1.25, 14);
    expect((5 * k.properTick) / k.observedTick).toBeCloseTo(4, 14);
  });

  it.each([0.15, 1, 1000])(
    "light clock ratio is gamma whatever the mirror distance (%f m)",
    (d) => {
      const k = lightClock(d, { beta: 0.9 });
      expect(k.observedTick / k.properTick).toBeCloseTo(
        lorentzFactor({ beta: 0.9 }),
        12,
      );
      expect(k.path ** 2 / (k.restLeg ** 2 + k.travelLeg ** 2)).toBeCloseTo(
        1,
        12,
      );
    },
  );

  it("400 m train at 0.5c: the front strike is ≈ 0.67 µs earlier on the train", () => {
    const dt = simultaneityOffset(400, { beta: 0.5 });
    expect(dt * 1e6).toBeCloseTo(0.667, 3);
    const half = 200 / lorentzFactor({ beta: 0.5 });
    const [, front] = lorentzEvent(half, 0, { beta: 0.5 });
    const [, back] = lorentzEvent(-half, 0, { beta: 0.5 });
    expect(front).toBeLessThan(back);
    expect((back - front) / dt).toBeCloseTo(1, 12);
  });

  it.each([0, 0.1, 0.5, 0.9, 0.99, 0.999999])(
    "timelike order never flips at %f c",
    (beta) => {
      expect(intervalClass(100, 1e-6)).toBe("timelike");
      expect(orderCanFlip(100, 1e-6)).toBe(false);
      for (const sign of [1, -1]) {
        expect(lorentzEvent(sign * 100, 1e-6, { beta })[1]).toBeGreaterThan(0);
      }
    },
  );

  it("spacelike order flips for some observer; light is lightlike", () => {
    expect(orderCanFlip(1000, 1e-6)).toBe(true);
    expect(lorentzEvent(1000, 1e-6, { beta: 0.5 })[1]).toBeLessThan(0);
    expect(intervalClass(C, 1)).toBe("lightlike");
    expect(spacetimeInterval(C, 1)).toBe(0);
  });

  it("beaming is D⁴: 9 ahead and 1/9 behind at 0.5c", () => {
    expect(beaming(0, { beta: 0.5 })).toBeCloseTo(9, 12);
    expect(beaming(Math.PI, { beta: 0.5 })).toBeCloseTo(1 / 9, 12);
    expect(
      beaming(1, { beta: 0.9 }) / dopplerFactor(1, { beta: 0.9 }) ** 4,
    ).toBeCloseTo(1, 14);
  });

  it("web/physics/elevator-mirror: ½at² in a cabin, never faster than light over a light-year", () => {
    expect(STANDARD_GRAVITY).toBe(9.80665);
    const drop = elevatorLightDrop(3, STANDARD_GRAVITY);
    expect(drop / (0.5 * STANDARD_GRAVITY * (3 / C) ** 2)).toBeCloseTo(1, 14);
    expect(elevatorLightDrop(0, 9.8)).toBe(0);
    expect(elevatorLightDrop(3, 0)).toBe(0);
    expect(elevatorLightDrop(LIGHT_YEAR, 1e18)).toBeLessThanOrEqual(LIGHT_YEAR);
  });

  it.each([
    () => elevatorLightDrop(-1, 9.8),
    () => elevatorLightDrop(Infinity, 9.8),
    () => elevatorLightDrop(3, -1),
    () => elevatorLightDrop(3, Number.NaN),
    () => addVelocities(1.1, 0),
    () => addVelocities(0, 1),
    () => addVelocities(Number.NaN, 0),
    () => lightClock(0, { beta: 0.5 }),
    () => lightClock(1, { beta: 1 }),
    () => lorentzEvent(Infinity, 0, { beta: 0.5 }),
    () => simultaneityOffset(-1, { beta: 0.5 }),
    () => spacetimeInterval(Number.NaN, 0),
  ])("rejects invalid input %#", (call) => {
    expect(call).toThrow(PhysicsInputError);
  });
});
