import { describe, expect, it } from "vitest";
import { lorentzEvent, SPEED_OF_LIGHT as C } from "../../physics";
import { positionInFrame } from "../engine/frames";
import {
  BALL_STOPS,
  PREDICTION,
  TRAIN_LENGTH,
  TRAIN_STOPS,
  betaToKilometersPerHour,
  chart,
  physicalTime,
  positions,
  readings,
  worldlines,
} from "./scene";

describe("lab module 1, train and light", () => {
  it("the spec's numbers: 0.8 + 0.5 → 92.9% of c, not 130%; light is always c", () => {
    const r = readings({ tv: 0.8, bv: 0.5 });
    expect(r.newtonBall).toBeCloseTo(1.3, 12);
    expect(Number(r.ball.toFixed(3))).toBe(0.929);
    expect(r.light).toBe(1);
    expect(r.newtonLight).toBeCloseTo(1.8, 12);
    for (const tv of [0, 0.1, 0.5, 0.8, 0.99])
      expect(readings({ tv, bv: 0.3 }).light).toBe(1);
  });

  it("bullet train + thrown ball: Newton's 400 km/h, within 1 nm/s", () => {
    const tv = TRAIN_STOPS[0].beta;
    const bv = BALL_STOPS[0].beta;
    expect(betaToKilometersPerHour(tv)).toBeCloseTo(300, 9);
    const r = readings({ tv, bv });
    expect(betaToKilometersPerHour(r.ball)).toBeCloseTo(400, 9);
    expect(Math.abs((r.newtonBall - r.ball) * C)).toBeLessThan(1e-9);
  });

  it("the prediction is the spec's: train at 80%, options 180% / 100% / 20%, light → 100%", () => {
    expect(PREDICTION.options[PREDICTION.correct]).toBe(
      readings({ tv: PREDICTION.trainBeta, bv: 0 }).light,
    );
  });

  it("the chart's real curve never passes c, Newton's does", () => {
    const pts = chart(0.9);
    expect(pts.every((p) => p.real < 1)).toBe(true);
    expect(pts.some((p) => p.newton > 1)).toBe(true);
    expect(pts[0]).toEqual({ tv: 0, newton: 0.9, real: 0.9 });
  });

  it("in the train frame the ball moves at bv and the light at c (both views from one scene)", () => {
    const p = { tv: 0.8, bv: 0.5 };
    const wl = worldlines(p);
    // In the platform frame the flash and throw happen at (x0, 0); shift to that origin.
    const x0 = wl.light(0);
    const [, t0p] = lorentzEvent(x0, 0, { beta: p.tv });
    const span: [number, number] = [-1e-5, 1e-5];
    const dtp = 1e-7;
    const at = (f: (t: number) => number, tp: number) =>
      positionInFrame(f, tp, p.tv, span);
    const ballSpeed = (at(wl.ball, t0p + dtp) - at(wl.ball, t0p)) / dtp / C;
    const lightSpeed = (at(wl.light, t0p + dtp) - at(wl.light, t0p)) / dtp / C;
    const trainSpeed =
      (at(wl.trainCentre, t0p + dtp) - at(wl.trainCentre, t0p)) / dtp / C;
    expect(ballSpeed).toBeCloseTo(0.5, 6);
    expect(lightSpeed).toBeCloseTo(1, 6);
    expect(trainSpeed).toBeCloseTo(0, 6);
  });

  it("positions: train frame keeps the train at rest with its rest length; ball and light keep their speeds", () => {
    const p = { tv: 0.8, bv: 0.5 };
    const a = positions(p, 1, 1);
    const b = positions(p, 1, 2);
    expect(a.train[1] - a.train[0]).toBeCloseTo(TRAIN_LENGTH, 6);
    expect(b.train[0]).toBeCloseTo(a.train[0], 6);
    // In the platform frame the train is contracted to 200 × 0.6 = 120 m.
    const g = positions(p, 0, 1);
    expect(g.train[1] - g.train[0]).toBeCloseTo(120, 6);
    expect(
      (g.light - positions(p, 0, 0).light) / physicalTime(1) / C,
    ).toBeCloseTo(1, 9);
    // Train frame: the train's own clock runs at the platform's pace on screen (tau = t'),
    // so the ball advances at 0.5c and the light at c in x' per t'.
    expect((b.ball - a.ball) / physicalTime(1) / C).toBeCloseTo(0.5, 6);
    expect((b.light - a.light) / physicalTime(1) / C).toBeCloseTo(1, 6);
    expect((b.platform[0] - a.platform[0]) / physicalTime(1) / C).toBeCloseTo(
      -0.8,
      6,
    );
  });
});
