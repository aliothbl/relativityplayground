import { describe, expect, it } from "vitest";
import { EARTH_TURNS, handAngle, shipPosition } from "./launch";

describe("launch helpers", () => {
  it("the Earth hand completes whole turns over a launch", () => {
    expect(handAngle(0, 1)).toBe(0);
    expect(handAngle(1 / (EARTH_TURNS * 4), 1)).toBeCloseTo(90);
  });
  it("the traveler hand runs 1/γ as fast and stays finite for huge γ", () => {
    expect(handAngle(0.25, 0.5)).toBeCloseTo(handAngle(0.125, 1));
    expect(handAngle(1, 1 / 707.1)).toBeGreaterThan(0);
    expect(Number.isFinite(handAngle(1, 1e-12))).toBe(true);
  });
  it("clamps progress", () => {
    expect(handAngle(-1, 1)).toBe(0);
    expect(shipPosition(2, false)).toBe(1);
  });
  it("moves the ship out, or out and back on a round trip", () => {
    expect(shipPosition(0.5, false)).toBe(0.5);
    expect(shipPosition(0.5, true)).toBe(1);
    expect(shipPosition(1, true)).toBe(0);
  });
});
