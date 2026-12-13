import { describe, expect, it } from "vitest";
import { JULIAN_YEAR, twinAges } from "../../physics";
import { DESTINATION_DISTANCE_M, DESTINATION_IDS, SPEED_STOPS } from "../space-trip/presets";
import { GAP_MIN } from "../space-trip/scale";
import { MAX_TICKS, diagramLayout, diagramModel, tickStep } from "./diagram";

const PROXIMA = DESTINATION_DISTANCE_M.proxima;
const GAPS = [...SPEED_STOPS.map((s) => s.gap), GAP_MIN, 1 - 1e-7];

describe("diagram model", () => {
  it("ends the worldlines at twinAges for round trips", () => {
    for (const id of DESTINATION_IDS) {
      for (const gap of GAPS) {
        const m = diagramModel(DESTINATION_DISTANCE_M[id], gap, true);
        const ages = twinAges(DESTINATION_DISTANCE_M[id], { gap }, { travelerAge: 0, stayAtHomeAge: 0 });
        expect(m.earthS / JULIAN_YEAR).toBe(ages.stayAtHome);
        expect(m.travelerS / JULIAN_YEAR).toBe(ages.traveler);
        expect(m.earth[1]).toEqual({ x: 0, t: m.earthS });
        expect(m.traveler.at(-1)).toEqual({ x: 0, t: m.earthS });
      }
    }
  });

  it("round trip: out to the destination at half time and back; one way: one leg", () => {
    const rt = diagramModel(PROXIMA, 0.01, true);
    expect(rt.traveler).toHaveLength(3);
    expect(rt.traveler[1]).toEqual({ x: rt.distance, t: rt.earthS / 2 });
    const ow = diagramModel(PROXIMA, 0.01, false);
    expect(ow.traveler).toEqual([
      { x: 0, t: 0 },
      { x: ow.distance, t: ow.earthS },
    ]);
  });

  it("Proxima at 99% round trip: 8.6 years on Earth, 1.2 on board, ticks every year", () => {
    const m = diagramModel(PROXIMA, 0.01, true);
    expect(m.earthS / JULIAN_YEAR).toBeCloseTo(8.57, 2);
    expect(m.travelerS / JULIAN_YEAR).toBeCloseTo(1.21, 2);
    expect(m.step).toBe(JULIAN_YEAR);
    expect(m.earthTicks).toHaveLength(8);
    expect(m.travelerTicks).toHaveLength(1);
  });

  it("keeps ≤ 40 ticks per worldline and fewer on board, at every preset and speed stop", () => {
    for (const id of DESTINATION_IDS) {
      for (const gap of GAPS) {
        for (const rt of [false, true]) {
          const m = diagramModel(DESTINATION_DISTANCE_M[id], gap, rt);
          expect(m.earthTicks.length).toBeLessThanOrEqual(MAX_TICKS);
          expect(m.travelerTicks.length).toBeLessThanOrEqual(m.earthTicks.length);
          expect(m.earthTicks.length).toBeGreaterThan(0);
        }
      }
    }
  });

  it("places traveler ticks on the worldline, every step of proper time", () => {
    const m = diagramModel(PROXIMA, 0.1, true);
    const gamma = m.earthS / m.travelerS;
    m.travelerTicks.forEach((e, i) => {
      expect(e.t).toBeCloseTo((i + 1) * m.step * gamma, -1);
      const out = Math.min(e.t, m.earthS - e.t);
      expect(e.x).toBeCloseTo(out * 0.9, -1);
    });
  });

  it("picks steps 1, 5, 10… years, clock units below a year, and never more than 40 ticks", () => {
    const y = JULIAN_YEAR;
    expect(tickStep(8.6 * y)).toBe(y);
    expect(tickStep(41 * y)).toBe(5 * y);
    expect(tickStep(205 * y)).toBe(10 * y);
    expect(tickStep(5.1e6 * y)).toBe(500_000 * y);
    expect(tickStep(2.56)).toBe(0.1);
    expect(tickStep(3600)).toBe(300);
    for (const d of [1e-3, 0.7, 59, 1e5, 3e7, 1e9, 1e20]) {
      expect(Math.floor(d / tickStep(d))).toBeLessThanOrEqual(MAX_TICKS);
    }
  });
});

describe("diagram layout", () => {
  it("draws light at 45°: equal pixels per second and per light-second", () => {
    for (const gap of GAPS) {
      for (const rt of [false, true]) {
        const m = diagramModel(PROXIMA, gap, rt);
        const { x, t } = diagramLayout(m);
        const L = m.earthS / 2;
        const dx = x(L) - x(0);
        const dy = t(0) - t(L);
        expect(dx / dy).toBeCloseTo(1, 9);
      }
    }
  });

  it("fits the whole trip in the plot", () => {
    for (const id of DESTINATION_IDS) {
      for (const gap of GAPS) {
        for (const rt of [false, true]) {
          const m = diagramModel(DESTINATION_DISTANCE_M[id], gap, rt);
          const { x, t } = diagramLayout(m);
          const [x0, x1] = x.range();
          const [y0, y1] = t.range();
          for (const e of [...m.traveler, ...m.earth]) {
            expect(x(e.x)).toBeGreaterThanOrEqual(x0! - 1e-9);
            expect(x(e.x)).toBeLessThanOrEqual(x1! + 1e-9);
            expect(t(e.t)).toBeLessThanOrEqual(y0! + 1e-9);
            expect(t(e.t)).toBeGreaterThanOrEqual(y1! - 1e-9);
          }
        }
      }
    }
  });
});
