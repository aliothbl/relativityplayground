import { describe, expect, it } from "vitest";
import { DEFAULT_STATE, type ScenarioState, decodeState, encodeState } from "./state";

const roundTrip = (s: ScenarioState) => decodeState(new URLSearchParams(encodeState(s).toString()));

describe("URL state codec", () => {
  it.each<[string, ScenarioState]>([
    ["default", DEFAULT_STATE],
    ["preset at the slider top", { ...DEFAULT_STATE, destination: { kind: "preset", id: "andromeda" }, gap: 1e-6 }],
    ["custom km", { ...DEFAULT_STATE, destination: { kind: "custom", value: 12345.6, unit: "km" }, gap: 0.01 }],
    ["custom ly", { ...DEFAULT_STATE, destination: { kind: "custom", value: 4.2465, unit: "ly" }, gap: 0.9999995459 }],
    ["round trip with ages", { ...DEFAULT_STATE, roundTrip: true, ages: { traveler: 8, twin: 35 } }],
    ["see tab", { ...DEFAULT_STATE, see: "contraction" }],
    ["colors looking back", { ...DEFAULT_STATE, see: "colors", look: "back" }],
  ])("round-trips %s exactly", (_name, s) => {
    expect(roundTrip(s)).toEqual(s);
  });

  it("writes gap 1e-6 as a short exact string", () => {
    expect(encodeState({ ...DEFAULT_STATE, gap: 1e-6 }).get("g")).toBe("0.000001");
  });

  it("omits ages on one-way trips", () => {
    const q = encodeState(DEFAULT_STATE);
    expect(q.has("ta")).toBe(false);
    expect(q.has("rt")).toBe(false);
  });

  it("falls back per field on invalid input", () => {
    const s = decodeState(new URLSearchParams("v=1&d=pluto&g=0&rt=1&ta=-1&wa=30"));
    expect(s.destination).toEqual(DEFAULT_STATE.destination);
    expect(s.gap).toBe(DEFAULT_STATE.gap);
    expect(s.roundTrip).toBe(true);
    expect(s.ages).toEqual({ traveler: 20, twin: 30 });
  });

  it("accepts whole-year ages only", () => {
    expect(decodeState(new URLSearchParams("v=1&rt=1&ta=8.5&wa=151")).ages).toEqual({ traveler: 20, twin: 20 });
  });

  it.each(["v=1&d=custom&dist=-3&unit=ly", "v=1&d=custom&dist=5&unit=parsec", "v=1&d=custom&dist=abc&unit=km"])(
    "rejects a bad custom distance: %s",
    (qs) => expect(decodeState(new URLSearchParams(qs)).destination).toEqual(DEFAULT_STATE.destination),
  );

  it.each(["g=1.5", "g=1", "g=1e-7", "g=NaN", "g="])("rejects gap %s", (g) => {
    expect(decodeState(new URLSearchParams(`v=1&${g}`)).gap).toBe(DEFAULT_STATE.gap);
  });

  it("returns all defaults for an unknown or missing version", () => {
    expect(decodeState(new URLSearchParams("v=2&d=moon&g=0.1"))).toEqual(DEFAULT_STATE);
    expect(decodeState(new URLSearchParams("d=moon"))).toEqual(DEFAULT_STATE);
  });
});

describe("distance limits (review C-1)", () => {
  it.each(["dist=1e300&unit=ly", "dist=1e292&unit=ly", "dist=1e12&unit=ly", "dist=1e30&unit=km"])(
    "rejects an overflowing custom distance: %s",
    (qs) => expect(decodeState(new URLSearchParams(`v=1&d=custom&${qs}`)).destination).toEqual(DEFAULT_STATE.destination),
  );
  it("accepts the cap itself", () => {
    expect(decodeState(new URLSearchParams("v=1&d=custom&dist=1e11&unit=ly")).destination).toEqual({
      kind: "custom",
      value: 1e11,
      unit: "ly",
    });
  });
});

describe("see tab", () => {
  it("is always written and an unknown value falls back to the default", () => {
    expect(encodeState(DEFAULT_STATE).get("see")).toBe("contraction");
    expect(decodeState(new URLSearchParams("v=1&see=warp")).see).toBe("contraction");
    expect(decodeState(new URLSearchParams("v=1&look=up")).look).toBe("fwd");
  });
});
