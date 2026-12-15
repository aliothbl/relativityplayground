import { describe, expect, it } from "vitest";
import { simultaneityOffset } from "../../physics";
import { decodeLab, encodeLab } from "../engine/codec";
import { readings as strikeReadings } from "../simultaneity/scene";
import { readings as tripReadings } from "../twins-live/scene";
import {
  addEvent,
  ages,
  axes,
  cone,
  DEFAULTS,
  DURATION,
  type Event,
  events,
  FRAMES,
  fromFrame,
  hyperbolas,
  interval,
  MAX_BETA,
  MAX_EVENTS,
  moveEvent,
  observed,
  type Params,
  PLOT,
  PRESETS,
  presetOf,
  projection,
  readings,
  relation,
  removeEvent,
  scene,
  selected,
  span,
  SPECS,
  withEvents,
} from "./scene";

const preset = (id: string) =>
  PRESETS.find((x) => x.id === id)?.params as Params;
const close = (a: Event, b: Event, digits = 6) => {
  expect(a[0]).toBeCloseTo(b[0], digits);
  expect(a[1]).toBeCloseTo(b[1], digits);
};

describe("Minkowski diagram", () => {
  it("the prediction's pair swaps order at 0.6c: B goes from year 1 to year −1", () => {
    const r = readings(DEFAULTS);
    expect(r.gamma).toBeCloseTo(1.25, 12);
    close(r.other[1] as Event, [3, -1]);
    expect(r.yourOrder).toEqual([[1], [2]]);
    expect(r.theirOrder).toEqual([[2], [1]]);
  });

  it("outside the cone the order swaps exactly past the simultaneity speed, inside never", () => {
    const a: Event = [0, 0];
    for (const b of [
      [3, 1],
      [-3, 1],
      [2, -0.5],
    ] as Event[]) {
      const rel = relation(a, b);
      expect(rel.kind).toBe("elsewhere");
      expect(rel.canSwap).toBe(true);
      expect(observed(b, rel.together)[1]).toBeCloseTo(0, 9);
      const beyond = observed(b, rel.together + 0.01 * Math.sign(rel.together));
      expect(Math.sign(beyond[1])).toBe(-Math.sign(b[1]));
    }
    for (const b of [
      [1, 3],
      [-2, 2.1],
      [0, 1],
    ] as Event[]) {
      expect(relation(a, b)).toMatchObject({ kind: "future", canSwap: false });
      expect(relation(b, a).kind).toBe("past");
      for (let v = -MAX_BETA; v <= MAX_BETA; v += 0.05)
        expect(observed(b, v)[1]).toBeGreaterThan(0);
    }
    expect(relation(a, [2, 2]).kind).toBe("light");
    expect(relation(a, a).kind).toBe("same");
    expect(relation(a, [3, 5]).proper).toBeCloseTo(4, 9);
  });

  it("the interval is the same for both observers, and the transform undoes itself", () => {
    for (const ob of [-0.9, -0.3, 0, 0.6, 0.9]) {
      const [a, b] = [
        [1, -2],
        [-2.5, 4],
      ] as Event[] as [Event, Event];
      expect(interval(observed(a, ob), observed(b, ob))).toBeCloseTo(
        interval(a, b),
        6,
      );
      close(fromFrame(observed(b, ob), ob), b);
    }
  });

  it("presets agree with modules 3 and 4", () => {
    const strikes = preset("strikes");
    const r = readings(strikes);
    expect(r.yourOrder).toEqual([[1, 2]]);
    expect(r.theirOrder).toEqual([[2], [1]]); // the front strike first
    const gap = (r.other[0] as Event)[1] - (r.other[1] as Event)[1];
    const { offset } = strikeReadings({ tv: 0.5, len: 400 });
    expect(gap).toBeCloseTo(offset * 1e6, 6);
    expect(offset).toBe(simultaneityOffset(400, { beta: 0.5 }));

    const trip = tripReadings({ d: 4, sv: 0.8 });
    const t = ages(preset("trip"));
    expect(t?.earth).toBeCloseTo(trip.earth, 6);
    expect(t?.traveler).toBeCloseTo(trip.traveler, 6);
    // A turnaround farther than light can go is no trip at all.
    expect(ages(moveEvent(preset("trip"), 2, [8, 5]))).toBeNull();

    expect(readings(preset("cause")).theirOrder).toEqual([[1], [2]]);
    for (const { id, params } of PRESETS) expect(presetOf(params)).toBe(id);
    expect(presetOf(moveEvent(DEFAULTS, 2, [1, 1]))).toBeUndefined();
  });

  it("adds, moves and removes events; they snap and never leave your view", () => {
    let p = addEvent(DEFAULTS);
    expect(p).toMatchObject({ n: 3, sel: 3, x3: -1, t3: 3 });
    p = addEvent(p, [1.234, 9]);
    expect(events(p)[3]).toEqual([1.2, 5]);
    p = removeEvent(p, 1);
    expect(events(p)).toEqual([
      [3, 1],
      [-1, 3],
      [1.2, 5],
    ]);
    expect(p.sel).toBe(3);
    expect(removeEvent(p, 3).sel).toBe(0);
    while (p.n < MAX_EVENTS) p = addEvent(p);
    expect(addEvent(p)).toBe(p);
    expect(moveEvent(DEFAULTS, 4, [0, 0])).toBe(DEFAULTS);
    for (let i = 0; i < MAX_EVENTS; i++) p = removeEvent(p, 1);
    expect(events(p)).toEqual([]);
    expect(readings(p).theirOrder).toEqual([]);
    expect(Number.isFinite(scene(p, 3).now)).toBe(true);
  });

  it("the sweep makes events happen in each observer's own order", () => {
    const first = { yours: [] as number[], theirs: [] as number[] };
    for (let tau = 0; tau <= DURATION; tau += 0.05) {
      const s = scene(DEFAULTS, tau);
      for (const k of ["yours", "theirs"] as const)
        s[k].forEach((d, i) => {
          if (d && !first[k].includes(i + 1)) first[k].push(i + 1);
        });
    }
    expect(first).toEqual({ yours: [1, 2], theirs: [2, 1] });
    expect(scene(DEFAULTS, 0).yours).toEqual([false, false]);
    expect(span(DEFAULTS)).toEqual([expect.closeTo(-2), expect.closeTo(2)]);
  });

  it("the drawing: light at 45° in every view, axes like scissors, every event in view", () => {
    for (const { params } of PRESETS)
      for (const q of [0, 0.37, 1])
        for (const ob of [-0.9, 0, params.ob, 0.9]) {
          const p = { ...params, ob };
          const v = projection(p, q);
          const apex = v.px([0, 0]);
          for (const e of cone(v, [0, 0]).future.slice(1)) {
            const [x, y] = v.px(e);
            expect(Math.abs((x - apex[0]) / (y - apex[1]))).toBeCloseTo(1, 6);
          }
          for (const e of events(p)) {
            const [x, y] = v.px(e);
            expect(x).toBeGreaterThanOrEqual(PLOT.x - 1e-6);
            expect(x).toBeLessThanOrEqual(PLOT.x + PLOT.w + 1e-6);
            expect(y).toBeGreaterThanOrEqual(PLOT.y - 1e-6);
            expect(y).toBeLessThanOrEqual(PLOT.y + PLOT.h + 1e-6);
            close(v.at(x, y), e);
          }
        }
    // Tilt = the speed, mirrored for both axes (your view); upright in the observer's own.
    const slope = (q: number, b: number) => {
      const v = projection(DEFAULTS, q);
      const a = axes(v, b, 1);
      const [o, t, x] = [v.px([0, 0]), v.px(a.time[1]), v.px(a.space[1])];
      return [(t[0] - o[0]) / (o[1] - t[1]), (o[1] - x[1]) / (x[0] - o[0])];
    };
    close(slope(0, 0.6) as unknown as Event, [0.6, 0.6]);
    close(slope(1, 0.6) as unknown as Event, [0, 0]);
    close(slope(1, 0) as unknown as Event, [-0.6, -0.6]);
  });

  it("every point of a hyperbola is the same proper time from the origin, at any speed", () => {
    for (const q of [0, 1]) {
      const curves = hyperbolas(projection(DEFAULTS, q), 1);
      expect(curves.length).toBeGreaterThan(0);
      for (const curve of curves) {
        const k = Math.sqrt(interval([0, 0], curve[0] as Event));
        expect(k).toBeCloseTo(Math.round(k), 4);
        for (const e of curve)
          expect(Math.sqrt(interval([0, 0], e))).toBeCloseTo(k, 4);
      }
    }
    // The observer's first tick lies on the first curve.
    const tick = axes(projection(DEFAULTS, 0), 0.6, 1).timeTicks.find(
      (e) => Math.abs(observed(e, 0.6)[1] - 1) < 1e-6,
    ) as Event;
    close(tick, [0.75, 1.25]);
  });

  it("round-trips through the link, and a broken link stays inside the view", () => {
    for (const { params } of PRESETS) {
      const p = { ...params, ob: -0.35, hy: 1, sel: 2 };
      const url = encodeLab<Params>(
        {
          flow: { step: "explore", answer: 0 },
          frame: 1,
          rate: 0.5,
          t: 2,
          params: p,
        },
        SPECS,
      );
      const back = decodeLab<Params>(url, SPECS, FRAMES);
      expect(back.params).toEqual(p);
      expect(back).toMatchObject({ frame: 1, rate: 0.5, t: 2 });
    }
    const odd = decodeLab<Params>(
      "?v=1&s=explore&n=2.4&x1=19&t2=-20&sel=5",
      SPECS,
      FRAMES,
    ).params;
    expect(events(odd)).toEqual([
      [5, 0],
      [3, -5],
    ]);
    expect(selected(odd)).toBe(0);
    expect(withEvents(odd, []).n).toBe(0);
  });
});
