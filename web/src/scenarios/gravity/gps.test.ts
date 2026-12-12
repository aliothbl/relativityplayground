import { describe, expect, it } from "vitest";
import { gpsDrift } from "../../physics";
import { formatDistance, gpsBars, isValidDays, positionErrorAfter, signedMicro } from "./gps";
import { DEFAULT_STATE, decodeState, encodeState } from "./state";

describe("GPS bars", () => {
  it("come from gpsDrift(), and the shown values sum exactly: gravity + speed = net", () => {
    const d = gpsDrift();
    const [g, s, n] = gpsBars();
    expect([g!.value, s!.value, n!.value]).toEqual([d.gravity, d.speed, d.net]);
    expect(Math.round((g!.shown + s!.shown) * 100)).toBe(Math.round(n!.shown * 100));
    expect([g!.shown, s!.shown, n!.shown]).toEqual([45.65, -7.21, 38.44]);
    expect(g!.fraction).toBe(1);
  });

  it("signed values: +45.65 and -7.21", () => {
    expect(signedMicro(45.65, "en")).toBe("+45.65");
    expect(signedMicro(-7.21, "en")).toBe("-7.21");
  });
});

describe("position error", () => {
  it("is zero with the correction on, about 11.5 km per day without it, and linear", () => {
    expect(positionErrorAfter(3, false)).toBe(0);
    expect(formatDistance(positionErrorAfter(1, true), "en")).toBe("11.5 kilometers");
    expect(positionErrorAfter(4, true)).toBeCloseTo(4 * positionErrorAfter(1, true), 6);
    expect(formatDistance(positionErrorAfter(0, true), "en")).toBe("0 meters");
  });

  it("days: 0 to 7 in half days", () => {
    expect([0, 0.5, 7].every(isValidDays)).toBe(true);
    expect([-1, 0.3, 7.5, NaN].some(isValidDays)).toBe(false);
  });
});

describe("GPS URL state", () => {
  it("round-trips an open panel and opens on the GPS orbit from a GPS story link", () => {
    const s = { ...DEFAULT_STATE, place: "gps" as const, gps: { open: true, days: 3.5, correctionOff: true } };
    expect(decodeState(encodeState(s))).toEqual(s);
    expect(decodeState(new URLSearchParams("v=1&p=sun&gps=1")).place).toBe("gps");
    expect(decodeState(new URLSearchParams("v=1&p=gps&gd=9&off=1")).gps).toEqual(DEFAULT_STATE.gps);
  });
});
