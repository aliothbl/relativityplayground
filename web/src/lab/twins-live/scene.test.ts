import { describe, expect, it } from "vitest";
import { decodeLab, encodeLab } from "../engine/codec";
import { LIGHT_YEAR, twinAges } from "../../physics";
import {
  DURATION,
  frameBeta,
  FRAMES,
  MOMENTS,
  type Params,
  PLOT,
  projection,
  readings,
  scene,
  signalsReceived,
  SPECS,
  toFrame,
  trip,
} from "./scene";

const def: Params = { d: SPECS.d.def, sv: SPECS.sv.def };
const CASES: Params[] = [
  def,
  { d: 2, sv: 0.5 },
  { d: 6, sv: 0.5 },
  { d: 3, sv: 0.6 },
  { d: 6, sv: 0.95 },
  { d: 2, sv: 0.95 },
];
const BETAS = (p: Params) => [0, 1, 2].map((f) => frameBeta(p, f));
const [before, after] = MOMENTS.map((m) => m.t) as [number, number, number];

describe("lab module 4, twins live", () => {
  it("4 light-years at 80% of c: 10 years on Earth, 6 on board, the same as twinAges", () => {
    const r = readings(def);
    expect(r.earth).toBeCloseTo(10, 9);
    expect(r.traveler).toBeCloseTo(6, 9);
    const ages = twinAges(def.d * LIGHT_YEAR, { beta: def.sv });
    expect(r.earth).toBeCloseTo(ages.stayAtHome - 20, 9);
    expect(r.traveler).toBeCloseTo(ages.traveler - 20, 9);
    expect(trip(def).earthBirthdays).toHaveLength(10);
    expect(trip(def).travelerBirthdays).toHaveLength(6);
  });

  it("yearly signals: one on the way out, nine on the way back (Doppler 1/3 and 3)", () => {
    expect(signalsReceived(def)).toEqual({ out: 1, back: 9 });
    const r = readings(def);
    expect(r.everyOut).toBeCloseTo(3, 9);
    expect(r.perYearBack).toBeCloseTo(3, 9);
    // Doppler and the diagram's 45° lines agree for any trip.
    for (const p of CASES) {
      const { out, back } = signalsReceived(p);
      const { traveler, everyOut, perYearBack } = readings(p);
      expect(out).toBe(Math.floor(traveler / 2 / everyOut + 1e-9));
      expect(Math.abs(back - (traveler / 2) * perYearBack)).toBeLessThan(
        1 + 1e-9,
      );
    }
  });

  it("every signal is a 45° line in every frame, and ends on the other twin's line", () => {
    for (const p of CASES) {
      const g = trip(p);
      for (const b of BETAS(p))
        for (const s of [...g.fromEarth, ...g.fromTraveler]) {
          const [x0, t0] = toFrame(s.from, b);
          const [x1, t1] = toFrame(s.to, b);
          expect(Math.abs(x1 - x0)).toBeCloseTo(t1 - t0, 9);
        }
      for (const { to } of g.fromEarth)
        expect(to[0]).toBeCloseTo(
          p.sv * Math.min(to[1], readings(p).earth - to[1]),
          9,
        );
    }
  });

  it("the traveler's now on Earth swings from 1.8 to 8.2 years at the turnaround", () => {
    const r = readings(def);
    expect(r.nowBefore).toBeCloseTo(1.8, 9);
    expect(r.nowAfter).toBeCloseTo(8.2, 9);
    expect(scene(def, before, 0).travelerNow[1]).toBeCloseTo(r.nowBefore, 9);
    expect(scene(def, after, 0).travelerNow[1]).toBeCloseTo(r.nowAfter, 9);
    // The turnaround itself takes the twins no time.
    expect(scene(def, after, 0).ship).toEqual(scene(def, before, 0).ship);
    // That line is horizontal in the traveler's frame of each leg.
    for (const [tau, b] of [
      [before, def.sv],
      [after, -def.sv],
    ] as const) {
      const s = scene(def, tau, b);
      expect(toFrame(s.travelerNow, b)[1]).toBeCloseTo(
        toFrame(s.ship, b)[1],
        9,
      );
    }
  });

  it("the ship is still in its own leg's frame, and the trip ends the same in all frames", () => {
    for (const p of CASES) {
      expect(toFrame(trip(p).turn, p.sv)[0]).toBeCloseTo(0, 9);
      const back = [trip(p).turn, trip(p).reunion].map(
        (e) => toFrame(e, -p.sv)[0],
      );
      expect(back[0]).toBeCloseTo(back[1] as number, 9);
      for (const b of BETAS(p)) {
        const s = scene(p, DURATION, b);
        expect(s.earthBirthdays).toHaveLength(trip(p).earthBirthdays.length);
        expect(s.travelerBirthdays).toHaveLength(
          trip(p).travelerBirthdays.length,
        );
        expect(
          [...s.fromEarth, ...s.fromTraveler].every((x) => x.received),
        ).toBe(true);
        expect(s.earth[1]).toBeCloseTo(readings(p).earth, 9);
      }
    }
  });

  it("everything drawn sits at or below the frame's now, at every instant", () => {
    for (const p of CASES)
      for (const b of BETAS(p))
        for (let tau = 0; tau <= DURATION; tau += 0.5) {
          const s = scene(p, tau, b);
          for (const e of [s.earth, s.star, s.ship])
            expect(toFrame(e, b)[1]).toBeCloseTo(s.now, 8);
          for (const { head } of [...s.fromEarth, ...s.fromTraveler])
            expect(toFrame(head, b)[1]).toBeLessThanOrEqual(s.now + 1e-8);
        }
  });

  it("the projection fits the plot and keeps light at 45°, also between frames", () => {
    for (const p of CASES)
      for (const b of [...BETAS(p), p.sv / 2, -p.sv / 3]) {
        const to = projection(p, b);
        for (let tau = 0; tau <= DURATION; tau += 1) {
          const s = scene(p, tau, b);
          for (const e of [s.earth, s.star, s.ship, s.travelerNow]) {
            const [x, y] = to(e);
            expect(x).toBeGreaterThanOrEqual(PLOT.x);
            expect(x).toBeLessThanOrEqual(PLOT.x + PLOT.w);
            expect(y).toBeGreaterThanOrEqual(PLOT.y);
            expect(y).toBeLessThanOrEqual(PLOT.y + PLOT.h);
          }
        }
        const [x0, y0] = to([0, 0]);
        const [x1, y1] = to([1, 1]);
        expect(x1 - x0).toBeCloseTo(y0 - y1, 8);
      }
  });

  it("the traveler is younger at every corner of the sliders", () => {
    for (const d of [SPECS.d.min, SPECS.d.max])
      for (const sv of [SPECS.sv.min, SPECS.sv.max])
        expect(readings({ d, sv }).traveler).toBeLessThan(
          readings({ d, sv }).earth,
        );
  });

  it("every trip survives the link (no param may reuse the engine's own URL keys)", () => {
    for (const params of CASES) {
      const state = {
        flow: { step: "explore" as const, answer: 1 },
        frame: 2,
        rate: 1 as const,
        t: 6.5,
        params,
      };
      expect(decodeLab<Params>(encodeLab(state, SPECS), SPECS, FRAMES)).toEqual(
        state,
      );
    }
  });
});
