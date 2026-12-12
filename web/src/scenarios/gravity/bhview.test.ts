import { describe, expect, it } from "vitest";
import { CENTER, FAR_PX, HORIZON_PX, multipleAt, radiusPx, shipPoint, TICKS, VIEW } from "./bhview";
import { BH_DISTANCE } from "./scale";

/** Ship marker half-size, px (BlackHoleView draws it within this radius). */
const SHIP = 7;

describe("black-hole view mapping", () => {
  it("is monotonic over the slider's range", () => {
    let last = -Infinity;
    for (let m = BH_DISTANCE.min; m <= BH_DISTANCE.max; m *= 1.01) {
      const r = radiusPx(m);
      expect(r).toBeGreaterThan(last);
      last = r;
    }
    const ticks = TICKS.map(radiusPx);
    expect([...ticks].sort((a, b) => a - b)).toEqual(ticks);
  });

  it("places 1.01× and 100× inside the 360 px view, the ship never touching the horizon", () => {
    expect(radiusPx(BH_DISTANCE.min) - SHIP).toBeGreaterThan(HORIZON_PX);
    expect(radiusPx(BH_DISTANCE.max)).toBe(FAR_PX);
    expect(FAR_PX + SHIP).toBeLessThan(VIEW / 2);
    for (const angle of [0, Math.PI / 4, Math.PI, -Math.PI / 2]) {
      for (const m of [BH_DISTANCE.min, BH_DISTANCE.max]) {
        const p = shipPoint(m, angle);
        expect(p.x - SHIP).toBeGreaterThanOrEqual(0);
        expect(p.x + SHIP).toBeLessThanOrEqual(VIEW);
        expect(p.y - SHIP).toBeGreaterThanOrEqual(0);
        expect(p.y + SHIP).toBeLessThanOrEqual(VIEW);
        expect(Math.hypot(p.x - CENTER, p.y - CENTER)).toBeGreaterThan(HORIZON_PX + SHIP);
      }
    }
  });

  it("dragging inverts the mapping and clamps to 1.01–100", () => {
    for (const m of [1.01, 1.5, 3, 10, 37.4, 100]) expect(multipleAt(radiusPx(m))).toBeCloseTo(m, 2);
    expect(multipleAt(0)).toBe(1.01);
    expect(multipleAt(HORIZON_PX)).toBe(1.01);
    expect(multipleAt(1e6)).toBe(100);
  });
});
