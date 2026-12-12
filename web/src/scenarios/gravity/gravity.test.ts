import { describe, expect, it } from "vitest";
import { JULIAN_YEAR, SECONDS_PER_DAY } from "../../physics";
import { clockAt, combinedAt, computeGravity } from "./compute";
import { formatRate, formatSpan, slowdownText } from "./labels";
import { ORBIT_IDS, PLACE_IDS } from "./presets";
import { BH_DISTANCE, DURATION, POSITION_MAX, positionToValue, tidy, valueToPosition } from "./scale";
import { DEFAULT_STATE, decodeState, encodeState, type GravityState } from "./state";

const DAY = SECONDS_PER_DAY;
const state = (patch: Partial<GravityState>): GravityState => ({ ...DEFAULT_STATE, ...patch });

describe("all eight places compute through src/physics", () => {
  it.each(PLACE_IDS)("%s: 0 < rate < 1, deficit = 1 − rate, far = you / rate", (place) => {
    const r = computeGravity(state({ place, duration: DAY }));
    expect(r.rate).toBeGreaterThan(0);
    expect(r.rate).toBeLessThan(1);
    expect(r.deficit).toBeCloseTo(1 - r.rate, 12);
    expect(r.farS * r.rate).toBeCloseTo(r.youS, 6);
    expect(r.differenceS).toBeGreaterThan(0);
  });

  it("deeper is slower: neutron star < white dwarf < Sun < sea level < Everest", () => {
    const rate = (p: (typeof PLACE_IDS)[number]) => clockAt(p, 2).rate;
    expect(rate("neutron-star")).toBeLessThan(rate("white-dwarf"));
    expect(rate("white-dwarf")).toBeLessThan(rate("sun"));
    expect(rate("sun")).toBeLessThan(rate("sea-level"));
    expect(rate("sea-level")).toBeLessThan(rate("everest"));
  });

  it("reference values: black hole edge 0.0995, neutron star 0.81, sea level loses 2.5 µs per hour", () => {
    expect(clockAt("black-hole", 1.01).rate.toPrecision(3)).toBe("0.0995");
    expect(clockAt("neutron-star", 2).rate.toPrecision(2)).toBe("0.81");
    const sea = computeGravity(state({ place: "sea-level", duration: 3600 }));
    expect((sea.differenceS * 1e6).toPrecision(2)).toBe("2.5");
  });

  it("Everest vs sea level: about 3.5 ns more per hour, without cancellation", () => {
    const hour = (p: "sea-level" | "everest") => computeGravity(state({ place: p, duration: 3600 })).differenceS;
    expect(((hour("sea-level") - hour("everest")) * 1e9).toPrecision(2)).toBe("3.5");
  });
});

describe("combined mode (orbit vs sea level)", () => {
  it("ISS: speed wins (net behind); GPS: gravity wins (net ahead, about +38.4 µs/day)", () => {
    const iss = combinedAt("iss", DAY);
    const gps = combinedAt("gps", DAY);
    expect(iss && iss.gravityS > 0 && iss.speedS < 0 && iss.netS < 0).toBe(true);
    expect(gps && gps.gravityS > 0 && gps.speedS < 0 && gps.netS > 0).toBe(true);
    expect((gps!.netS * 1e6).toFixed(1)).toBe("38.4");
    expect(gps!.gravityS + gps!.speedS).toBe(gps!.netS);
  });

  it("is only computed for orbits, and only when switched on", () => {
    for (const place of PLACE_IDS) {
      const on = computeGravity(state({ place, combined: true }));
      expect(on.combined !== undefined).toBe(ORBIT_IDS.includes(place));
      expect(computeGravity(state({ place, combined: false })).combined).toBeUndefined();
    }
  });
});

describe("sliders", () => {
  it("are exact at both ends and monotonic", () => {
    for (const range of [BH_DISTANCE, DURATION]) {
      expect(positionToValue(0, range)).toBe(range.min);
      expect(positionToValue(POSITION_MAX, range)).toBe(range.max);
      let last = 0;
      for (let p = 0; p <= POSITION_MAX; p += 50) {
        const v = positionToValue(p, range);
        expect(v).toBeGreaterThan(last);
        expect(valueToPosition(v, range)).toBeCloseTo(p, 6);
        last = v;
      }
    }
  });

  it("never go below 1.01 r_s, even through tidy rounding", () => {
    expect(tidy(1.0049, BH_DISTANCE)).toBe(1.01);
    expect(tidy(positionToValue(-5, BH_DISTANCE), BH_DISTANCE)).toBe(1.01);
  });
});

describe("URL state", () => {
  it.each<Partial<GravityState>>([
    {},
    { place: "black-hole", bhDistance: 1.01 },
    { place: "black-hole", bhDistance: 37.4, duration: 3600 },
    { place: "gps", combined: true, duration: 10 * JULIAN_YEAR },
    { place: "everest", duration: 123456 },
  ])("round-trips %o", (patch) => {
    const s = state(patch);
    expect(decodeState(encodeState(s))).toEqual(s);
  });

  it("falls back per field; an unknown version gives the defaults", () => {
    expect(decodeState(new URLSearchParams("v=1&p=mars&bd=0.5&t=1&cm=yes"))).toEqual(DEFAULT_STATE);
    expect(decodeState(new URLSearchParams("v=2&p=gps"))).toEqual(DEFAULT_STATE);
    expect(decodeState(new URLSearchParams("v=1&p=gps&t=86400")).place).toBe("gps");
  });
});

describe("labels", () => {
  it("rate shows the first 3 digits of the deficit; slowdown switches wording", () => {
    const sea = clockAt("sea-level", 2);
    expect(formatRate(sea.rate, sea.deficit, "en")).toBe("0.999999999305");
    expect(slowdownText(10.05, 0.9, "en")).toBe("Your clock ticks 10.1 times slower than a clock far away.");
    expect(slowdownText(1, 2.12e-6, "en")).toBe("Your clock ticks 2.12 parts per million slower than a clock far away.");
    expect(slowdownText(1, 6.96e-10, "en")).toBe("Your clock ticks 0.696 parts per billion slower than a clock far away.");
  });

  it("spans below a microsecond read in nanoseconds", () => {
    expect(formatSpan(3.47e-9, "en")).toBe("3.47 nanoseconds");
    expect(formatSpan(2.5e-6, "en")).toBe("2.5 microseconds");
  });
});
