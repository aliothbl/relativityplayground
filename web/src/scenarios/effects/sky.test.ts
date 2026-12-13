import { describe, expect, it } from "vitest";
import { CONE_DEG, coneShare, fisheye, sky, skyView } from "./sky";

const STARS = sky();

describe("sky", () => {
  it("is deterministic for a seed and differs between seeds", () => {
    expect(sky()).toEqual(STARS);
    expect(sky(1500, 12)).not.toEqual(STARS);
  });

  it("matches the solid-angle share within 2% at rest", () => {
    const v = skyView(STARS, 1);
    expect(Math.abs(v.inCone / v.total - coneShare(CONE_DEG))).toBeLessThan(
      0.02,
    );
    expect(coneShare(30)).toBeCloseTo(0.067, 4);
  });

  it("never moves a star away from straight ahead", () => {
    for (const gap of [0.5, 0.01, 1e-6]) {
      const v = skyView(STARS, gap);
      STARS.forEach((s, i) =>
        expect(v.seen[i]!).toBeLessThanOrEqual(s.theta + 1e-12),
      );
    }
  });

  it("crowds the sky ahead: more than 90% within 30° at 99%", () => {
    const counts = [1, 0.5, 0.1, 0.01].map((g) => skyView(STARS, g).inCone);
    for (let i = 1; i < counts.length; i++)
      expect(counts[i]!).toBeGreaterThan(counts[i - 1]!);
    expect(counts[3]! / STARS.length).toBeGreaterThan(0.9);
  });

  it("colors only visible light", () => {
    const rest = skyView(STARS, 1);
    expect(rest.color.every((c) => c !== null)).toBe(true);
    const fast = skyView(STARS, 0.01);
    expect(fast.color.some((c) => c === null)).toBe(true);
  });
});

describe("fisheye", () => {
  it("maps ahead to the centre, 90° to the rim and hides the back", () => {
    expect(fisheye(0, 100)).toBe(0);
    expect(fisheye(Math.PI / 4, 100)).toBeCloseTo(50, 12);
    expect(fisheye(Math.PI / 2, 100)).toBeCloseTo(100, 12);
    expect(fisheye(2, 100)).toBeNull();
  });
});
