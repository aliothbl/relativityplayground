import { describe, expect, it } from "vitest";
import { SPEED_STOPS } from "./presets";
import { GAP_MIN, POSITION_MAX, SNAP_RADIUS, gapToPosition, positionToGap, positionToGapSnapped } from "./scale";

describe("slider scale", () => {
  it("is monotonic: higher position, smaller gap", () => {
    let prev = Infinity;
    for (let p = 0; p <= POSITION_MAX; p += 1) {
      const g = positionToGap(p);
      expect(g).toBeLessThan(prev);
      prev = g;
    }
  });
  it("ends exactly at 99.9999% and starts at β = 1e-7", () => {
    expect(positionToGap(POSITION_MAX)).toBe(GAP_MIN);
    expect(1 - positionToGap(0)).toBeCloseTo(1e-7, 15);
  });
  it("is continuous at the midpoint (β = 0.5)", () => {
    expect(positionToGap(500)).toBe(0.5);
    expect(positionToGap(499.999)).toBeCloseTo(0.5, 4);
    expect(positionToGap(500.001)).toBeCloseTo(0.5, 4);
  });
  it("inverts: gapToPosition(positionToGap(p)) ≈ p", () => {
    for (const p of [0, 1, 123.4, 250, 499, 500, 501, 750, 999, 1000]) {
      expect(gapToPosition(positionToGap(p))).toBeCloseTo(p, 6);
    }
  });
  it("places every stop inside the slider range, in speed order", () => {
    const positions = SPEED_STOPS.map((s) => gapToPosition(s.gap));
    for (const p of positions) {
      expect(p).toBeGreaterThan(0);
      expect(p).toBeLessThan(POSITION_MAX);
    }
    expect([...positions].sort((a, b) => a - b)).toEqual(positions);
  });
  it("clamps out-of-range positions", () => {
    expect(positionToGap(-5)).toBe(positionToGap(0));
    expect(positionToGap(5000)).toBe(GAP_MIN);
  });
});

describe("stop snapping (review H-1)", () => {
  it("each stop's gap round-trips exactly through its slider position", () => {
    for (const s of SPEED_STOPS) {
      expect(positionToGapSnapped(gapToPosition(s.gap), SPEED_STOPS)).toBe(s.gap);
    }
  });
  it("snaps within the radius and not beyond it", () => {
    const half = gapToPosition(0.5);
    expect(positionToGapSnapped(half + SNAP_RADIUS - 1, SPEED_STOPS)).toBe(0.5);
    expect(positionToGapSnapped(half + SNAP_RADIUS + 1, SPEED_STOPS)).not.toBe(0.5);
  });
  it("reaches the four labelled percentages exactly", () => {
    const gaps = [0.5, 0.1, 0.01, 1e-4].map((g) => positionToGapSnapped(Math.round(gapToPosition(g)), SPEED_STOPS));
    expect(gaps).toEqual([0.5, 0.1, 0.01, 1e-4]);
  });
});
