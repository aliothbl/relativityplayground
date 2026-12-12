import { describe, expect, it } from "vitest";
import { BAR, barX, dopplerView, formatNm, SUN_PEAK_NM } from "./doppler";

describe("dopplerView", () => {
  it("at (almost) rest both ways read 500 nm, cyan-green and visible", () => {
    const v = dopplerView(1 - 4.54e-7);
    expect(formatNm(v.ahead.nm, "en")).toBe("500");
    expect(formatNm(v.behind.nm, "en")).toBe("500");
    expect(v.ahead.band).toBe("visible");
    expect(v.ahead.rgb).not.toBeNull();
  });
  it("at 50%: 289 nm ahead (ultraviolet) and 866 nm behind (infrared), both invisible", () => {
    const v = dopplerView(0.5);
    expect(formatNm(v.ahead.nm, "en")).toBe("289");
    expect(formatNm(v.behind.nm, "en")).toBe("866");
    expect([v.ahead.band, v.behind.band]).toEqual(["ultraviolet", "infrared"]);
    expect([v.ahead.rgb, v.behind.rgb]).toEqual([null, null]);
  });
  it("ahead is always bluer and behind redder, more so with speed", () => {
    let prev = dopplerView(0.9);
    for (const gap of [0.5, 0.1, 0.01, 1e-4, 1e-6]) {
      const v = dopplerView(gap);
      expect(v.ahead.nm).toBeLessThan(prev.ahead.nm);
      expect(v.behind.nm).toBeGreaterThan(prev.behind.nm);
      expect(v.ahead.nm).toBeLessThan(SUN_PEAK_NM);
      prev = v;
    }
  });
});

describe("bar", () => {
  it("maps 300 and 900 nm to its ends and clamps beyond", () => {
    expect(barX(300)).toEqual({ x: BAR.x0, off: 0 });
    expect(barX(900)).toEqual({ x: BAR.x0 + BAR.width, off: 0 });
    expect(barX(0.35)).toEqual({ x: BAR.x0, off: -1 });
    expect(barX(707_000)).toEqual({ x: BAR.x0 + BAR.width, off: 1 });
    expect(barX(600).x).toBeCloseTo(BAR.x0 + BAR.width / 2, 12);
  });
  it("formats X-ray wavelengths with 2 significant digits", () => {
    expect(formatNm(0.3536, "en")).toBe("0.35");
    expect(formatNm(707_106.8, "en")).toBe("707,107");
  });
});

describe("windowStars", () => {
  it("is deterministic and inside the window", async () => {
    const { windowStars } = await import("./doppler");
    expect(windowStars()).toEqual(windowStars());
    for (const s of windowStars()) {
      expect(s.x).toBeGreaterThanOrEqual(0);
      expect(s.x).toBeLessThan(1);
      expect(s.y).toBeLessThan(1);
    }
  });
});
