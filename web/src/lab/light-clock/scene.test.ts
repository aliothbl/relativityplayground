import { describe, expect, it } from "vitest";
import { SPEED_OF_LIGHT as C } from "../../physics";
import {
  DURATION,
  physicalTime,
  positions,
  PREDICTION,
  readings,
  SPECS,
  triangle,
} from "./scene";

const def = { tv: SPECS.tv.def, d: SPECS.d.def };
const end = DURATION;

describe("lab module 2, light clock", () => {
  it("the spec's numbers: v = 0.6c → γ = 1.25, 4 train ticks per 5 platform ticks", () => {
    expect(readings(def).gamma).toBeCloseTo(1.25, 12);
    const p = positions(def, 0, end);
    expect(p.platform.ticks).toBe(5);
    expect(p.train.ticks).toBe(4);
  });

  it("the triangle is Pythagoras: (ct)² = (ct₀)² + (vt)², and t = γ t₀", () => {
    for (const tv of [0.1, 0.6, 0.866, 0.99]) {
      const r = readings({ tv, d: 30 });
      expect(r.path ** 2).toBeCloseTo(r.restLeg ** 2 + r.travelLeg ** 2, 6);
      expect(r.observedTick / r.properTick).toBeCloseTo(r.gamma, 12);
      const tri = triangle({ tv, d: 30 });
      expect(tri.h).toBe(30);
      expect(tri.x1 - tri.x0).toBeCloseTo(r.travelLeg, 9);
    }
  });

  it("the ratio does not depend on the mirror distance", () => {
    for (const d of [15, 30, 45]) {
      const r = readings({ tv: 0.6, d });
      expect(r.observedTick / r.properTick).toBeCloseTo(1.25, 12);
    }
    const p = positions({ tv: 0.6, d: 15 }, 0, end);
    expect([p.train.ticks, p.platform.ticks]).toEqual([8, 10]);
  });

  it("from the train its photon goes straight up and down and the platform clock is the slow one", () => {
    const p = { tv: 0.6, d: 30 };
    const xs = [0.3, 1.1, 2.7, 4.9].map((tau) => positions(p, 1, tau).train.x);
    for (const x of xs) expect(x).toBeCloseTo(xs[0] ?? NaN, 6);
    // In the train frame the photon's vertical speed is c: h = c·t until the top mirror.
    const tau = 0.25;
    expect(positions(p, 1, tau).train.h).toBeCloseTo(C * physicalTime(tau), 6);
    // Reciprocity: each frame sees the other's clock run slow.
    const v = positions(p, 1, end);
    expect([v.train.ticks, v.platform.ticks]).toEqual([5, 4]);
    // From the platform its own photon is the straight one.
    const ps = [0.3, 2.7].map((t) => positions(p, 0, t).platform.x);
    expect(ps[0]).toBeCloseTo(ps[1] ?? NaN, 9);
  });

  it("the moving clock's mirrors and car are contracted, the resting ones are not", () => {
    const p = { tv: 0.6, d: 30 };
    const a = positions(p, 0, 1);
    const b = positions(p, 1, 1);
    expect(a.train.mirrorHalf).toBeCloseTo(15 * 0.8, 9);
    expect(a.platform.mirrorHalf).toBe(15);
    expect(b.train.mirrorHalf).toBe(15);
    expect(b.platform.mirrorHalf).toBeCloseTo(15 * 0.8, 9);
    expect(a.car[1] - a.car[0]).toBeCloseTo(80, 9);
    expect(b.car[1] - b.car[0]).toBeCloseTo(100, 9);
    // The platform is contracted in the train frame and slides back at v.
    const w0 = b.platformEnds[1] - b.platformEnds[0];
    const w1 = a.platformEnds[1] - a.platformEnds[0];
    expect(w0).toBeCloseTo(w1 * 0.8, 6);
    const later = (positions(p, 1, 2).posts[0] ?? NaN) - (b.posts[0] ?? NaN);
    expect(later / (C * physicalTime(1))).toBeCloseTo(-0.6, 6);
  });

  it("at rest both frames show the same scene, and the prediction's answer is the train", () => {
    const p = { tv: 0, d: 30 };
    expect(positions(p, 1, 2)).toEqual(positions(p, 0, 2));
    expect(PREDICTION.options[PREDICTION.correct]).toBe("train");
    expect(readings({ tv: PREDICTION.trainBeta, d: 30 }).gamma).toBeGreaterThan(
      1,
    );
  });
});
