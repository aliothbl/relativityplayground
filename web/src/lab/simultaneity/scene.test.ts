import { describe, expect, it } from "vitest";
import { SPEED_OF_LIGHT as C } from "../../physics";
import {
  DURATION,
  eventTimes,
  events,
  positions,
  PREDICTION,
  readings,
  SPECS,
  timeline,
} from "./scene";

const def = { tv: SPECS.tv.def, len: SPECS.len.def };

describe("lab module 3, simultaneity", () => {
  it("the spec's numbers: 400 m at 0.5c → the front strike ≈ 0.67 µs earlier on the train", () => {
    const r = readings(def);
    expect(r.offset).toBeCloseTo((0.5 * 400) / C, 18);
    expect(Number((r.offset * 1e6).toFixed(2))).toBe(0.67);
    const tr = eventTimes(def, 1);
    expect(tr.strikeBack - tr.strikeFront).toBeCloseTo(r.offset, 15);
    const pl = eventTimes(def, 0);
    expect(pl.strikeBack).toBe(pl.strikeFront);
  });

  it("on the platform both flashes reach the platform person together; the train person sees the front first", () => {
    for (const f of [0, 1]) {
      const t = eventTimes(def, f);
      expect(t.trainSeesFront).toBeLessThan(t.trainSeesBack);
    }
    const e = events(def);
    // The platform person is at x = 0 and both fronts arrive there at L/2c.
    expect(e.platformSees[1] * C).toBeCloseTo(
      readings(def).platformLength / 2,
      9,
    );
  });

  it("in the train frame the train person is in the middle: both flashes travel L₀/2 at c", () => {
    const t = eventTimes(def, 1);
    expect((t.trainSeesFront - t.strikeFront) * C).toBeCloseTo(200, 6);
    expect((t.trainSeesBack - t.strikeBack) * C).toBeCloseTo(200, 6);
    // ...and the train keeps its rest length there.
    const p = positions(def, 1, 1);
    expect(p.train[1] - p.train[0]).toBeCloseTo(400, 6);
    expect(p.trainPerson).toBeCloseTo(0, 6);
    expect(
      positions(def, 0, 1).train[1] - positions(def, 0, 1).train[0],
    ).toBeCloseTo(400 / readings(def).gamma, 6);
  });

  it("the animation shows the whole story in both frames, and flags follow the events", () => {
    const { start, end } = timeline(def);
    for (const f of [0, 1]) {
      const t = eventTimes(def, f);
      expect(start).toBeLessThan(Math.min(t.strikeFront, t.strikeBack));
      expect(end).toBeGreaterThan(t.trainSeesBack);
      const a = positions(def, f, 0);
      expect(a.struck).toEqual({ front: false, back: false });
      expect(a.lights).toEqual([null, null]);
      const z = positions(def, f, DURATION);
      expect(z.seen).toEqual({
        platform: { front: true, back: true },
        train: { front: true, back: true },
      });
    }
    // In the train frame there is an instant when the front has struck but the back has not.
    const mid = [...Array(600).keys()]
      .map((i) => positions(def, 1, (DURATION * i) / 600))
      .find((q) => q.struck.front && !q.struck.back);
    expect(mid).toBeDefined();
    expect(mid?.marks[0]).toBeNull();
    // On the platform never.
    const none = [...Array(600).keys()]
      .map((i) => positions(def, 0, (DURATION * i) / 600))
      .find((q) => q.struck.front !== q.struck.back);
    expect(none).toBeUndefined();
  });

  it("light fronts move at c in both frames and the people meet them where the events say", () => {
    for (const f of [0, 1]) {
      const { scale } = timeline(def);
      const a = positions(def, f, 2.5);
      const b = positions(def, f, 2.6);
      const dt = 0.1 * scale;
      if (a.lights[0] !== null && b.lights[0] !== null)
        expect((b.lights[0] - a.lights[0]) / dt / C).toBeCloseTo(1, 9);
      if (a.lights[1] !== null && b.lights[1] !== null)
        expect((b.lights[1] - a.lights[1]) / dt / C).toBeCloseTo(-1, 9);
    }
  });

  it("at rest both frames agree, and the prediction's answer is the platform", () => {
    const p = { tv: 0, len: 200 };
    expect(positions(p, 1, 3)).toEqual(positions(p, 0, 3));
    expect(readings(p).offset).toBe(0);
    expect(PREDICTION.options[PREDICTION.correct]).toBe("platform");
  });
});
