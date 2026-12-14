import { describe, expect, it } from "vitest";
import {
  addVelocities,
  lorentzEvent,
  SPEED_OF_LIGHT as C,
} from "../../physics";
import { LAB_MODULES, modulePath, shippedModules } from "../modules";
import {
  createClock,
  FRAME,
  MAX_TICK,
  pause,
  play,
  restart,
  seek,
  setRate,
  step,
  tick,
  toggle,
} from "./clock";
import { decodeLab, encodeLab, type LabState, type ParamSpec } from "./codec";
import {
  ask,
  choose,
  explore,
  exploreUnlocked,
  isCorrect,
  reveal,
  skipToExplore,
  startFlow,
} from "./flow";
import { blend, ease, positionInFrame } from "./frames";

describe("lab-engine: simulation clock", () => {
  it("only advances while playing, by real time × rate, clamped per tick", () => {
    let c = createClock(10);
    expect(tick(c, 0.05).t).toBe(0);
    c = play(c);
    expect(tick(c, 0.05).t).toBeCloseTo(0.05, 12);
    expect(tick(setRate(c, 0.1), 0.05).t).toBeCloseTo(0.005, 12);
    expect(tick(setRate(c, 2), 0.05).t).toBeCloseTo(0.1, 12);
    expect(tick(c, 5).t).toBeCloseTo(MAX_TICK, 12); // a background tab does not jump
    expect(tick(c, -1)).toBe(c);
  });

  it("accepts only the offered rates (0.1× to 2×)", () => {
    const c = createClock(1);
    expect(setRate(c, 0.25).rate).toBe(0.25);
    expect(setRate(c, 3).rate).toBe(1);
    expect(setRate(c, 0.05).rate).toBe(1);
  });

  it("stops at the end, or loops; play at the end restarts", () => {
    let c = play(seek(createClock(1), 0.98));
    c = tick(c, 0.05);
    expect(c).toMatchObject({ t: 1, playing: false });
    expect(play(c).t).toBe(0);
    const looping = tick(
      play(seek(createClock(1, { loop: true }), 0.98)),
      0.05,
    );
    expect(looping.t).toBeCloseTo(0.03, 12);
    expect(looping.playing).toBe(true);
  });

  it("steps one frame and pauses; pause, toggle, seek and restart only change t/playing", () => {
    const c = play(seek(createClock(1), 0.5));
    expect(step(c, 1)).toMatchObject({ t: 0.5 + FRAME, playing: false });
    expect(step(c, -1).t).toBeCloseTo(0.5 - FRAME, 12);
    expect(step(seek(c, 0), -1).t).toBe(0);
    expect(pause(c).playing).toBe(false);
    expect(toggle(toggle(c)).playing).toBe(true);
    expect(seek(c, 7).t).toBe(1);
    expect(restart(c).t).toBe(0);
    expect(() => createClock(0)).toThrow(RangeError);
  });
});

describe("lab-engine: predict → reveal flow", () => {
  it("runs question → predict → reveal → explore, and reveal needs an answer", () => {
    let f = startFlow();
    expect(reveal(f)).toEqual(f);
    f = ask(f);
    expect(f.step).toBe("predict");
    expect(reveal(f).step).toBe("predict");
    expect(exploreUnlocked(f)).toBe(false);
    f = choose(choose(f, 2), 1); // changing your mind before the reveal is fine
    expect(f.answer).toBe(1);
    f = reveal(f);
    expect(f.step).toBe("reveal");
    expect(choose(f, 0).answer).toBe(1); // locked after the reveal
    expect(isCorrect(f, 1)).toBe(true);
    expect(isCorrect(f, 0)).toBe(false);
    f = explore(f);
    expect(exploreUnlocked(f)).toBe(true);
    expect(isCorrect(startFlow(), 0)).toBeNull();
    expect(skipToExplore(startFlow()).step).toBe("explore");
    expect(choose(ask(startFlow()), -1).answer).toBeNull();
  });
});

describe("lab-engine: URL codec", () => {
  type P = { tv: number; bv: number };
  const specs: Record<keyof P, ParamSpec> = {
    tv: { min: 0, max: 0.99, def: 0.8 },
    bv: { min: 0, max: 0.99, def: 0.5 },
  };
  const state: LabState<P> = {
    flow: { step: "reveal", answer: 1 },
    frame: 1,
    rate: 0.25,
    t: 1.5,
    params: { tv: 0.5, bv: 0.5 },
  };

  it("round-trips the whole state and omits defaults", () => {
    const q = encodeLab(state, specs);
    expect(q).toBe("?v=1&s=reveal&a=1&f=1&r=0.25&t=1.5&tv=0.5");
    expect(decodeLab(q, specs, 2)).toEqual(state);
  });

  it("falls back to defaults on missing, unknown or invalid values", () => {
    const d = decodeLab("?v=1&s=nope&a=x&f=5&r=3&t=-1&tv=2&bv=", specs, 2);
    expect(d).toEqual({
      flow: { step: "question", answer: null },
      frame: 0,
      rate: 1,
      t: null,
      params: { tv: 0.8, bv: 0.5 },
    });
    expect(decodeLab("?s=explore&tv=0.1", specs, 2).params.tv).toBe(0.8); // unknown version
    expect(decodeLab("", specs, 2).flow.step).toBe("question");
    // A reveal link without an answer reopens at the prediction.
    expect(decodeLab("?v=1&s=reveal", specs, 2).flow).toEqual({
      step: "predict",
      answer: null,
    });
  });
});

describe("lab-engine: frame switch", () => {
  it("is the identity in the ground frame", () => {
    expect(positionInFrame((t) => 3 + 2 * t, 4, 0, [0, 10])).toBe(11);
  });

  it("a platform post is seen moving back at −v from the train", () => {
    // A platform post at x = 0 seen from a train moving at 0.5c: x' = −v t'.
    const v = 0.5 * C;
    const xp = positionInFrame(() => 0, 2e-6, 0.5, [0, 1e-5]);
    expect(xp / (-v * 2e-6)).toBeCloseTo(1, 9);
  });

  it("agrees with the Lorentz transform and the velocity addition", () => {
    // A ball thrown at 0.5c on a train at 0.8c: in the train frame it moves at 0.5c.
    const w = addVelocities(0.5, 0.8) * C;
    const ball = (t: number) => w * t;
    const tPrime = 1e-6;
    const xp = positionInFrame(ball, tPrime, 0.8, [0, 1e-5]);
    expect(xp / (0.5 * C * tPrime)).toBeCloseTo(1, 9);
    const [x2, t2] = lorentzEvent(ball(3e-6), 3e-6, { beta: 0.8 });
    expect(positionInFrame(ball, t2, 0.8, [0, 1e-5]) / x2).toBeCloseTo(1, 9);
  });

  it("eases and blends between the two views", () => {
    expect(ease(-1)).toBe(0);
    expect(ease(0.5)).toBe(0.5);
    expect(ease(2)).toBe(1);
    expect(blend(10, 20, 0)).toBe(10);
    expect(blend(10, 20, 1)).toBe(20);
  });
});

describe("lab-engine: trail", () => {
  it("lists the seven modules in order; only shipped ones are offered", () => {
    expect(LAB_MODULES.map((mod) => mod.n)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(LAB_MODULES[0]?.id).toBe("train-light");
    expect(shippedModules().every((mod) => mod.shipped)).toBe(true);
    expect(modulePath("light-clock")).toBe("/lab/light-clock/");
  });
});
