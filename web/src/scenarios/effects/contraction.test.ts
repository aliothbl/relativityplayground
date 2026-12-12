import { describe, expect, it } from "vitest";
import { lightYearsToMeters } from "../../physics";
import { DESTINATION_DISTANCE_M } from "../space-trip/presets";
import {
  MIN_PX,
  SHIP_PX,
  TRACK_PX,
  contractionView,
  rulerDistance,
} from "./contraction";

const PROXIMA = DESTINATION_DISTANCE_M.proxima;

describe("contractionView", () => {
  it("keeps the rest length at (almost) zero speed", () => {
    const v = contractionView(1 - 1e-9, PROXIMA);
    expect(v.factor).toBeCloseTo(1, 12);
    expect(v.tripPx).toBeCloseTo(TRACK_PX, 9);
    expect(v.shipPx).toBeCloseTo(SHIP_PX, 9);
  });

  it("is monotonic: faster means shorter", () => {
    const gaps = [0.9, 0.5, 0.1, 0.01, 1e-3, 1e-4, 1e-6];
    const views = gaps.map((g) => contractionView(g, PROXIMA));
    for (let i = 1; i < views.length; i++) {
      expect(views[i]!.contractedM).toBeLessThan(views[i - 1]!.contractedM);
      expect(views[i]!.tripPx).toBeLessThanOrEqual(views[i - 1]!.tripPx);
      expect(views[i]!.shipPx).toBeLessThanOrEqual(views[i - 1]!.shipPx);
    }
  });

  it("never draws below the minimum width at 99.9999%", () => {
    const v = contractionView(1e-6, PROXIMA);
    expect(v.factor).toBeLessThan(MIN_PX / TRACK_PX);
    expect(v.tripPx).toBe(MIN_PX);
    expect(v.shipPx).toBe(MIN_PX);
  });

  it("Proxima at 99% is 0.60 light-years for the traveler", () => {
    const v = contractionView(0.01, PROXIMA);
    expect(rulerDistance(v.restM, "en")).toEqual({ value: "4.24", unit: "ly" });
    expect(rulerDistance(v.contractedM, "en")).toEqual({
      value: "0.60",
      unit: "ly",
    });
  });
});

describe("rulerDistance", () => {
  it("switches to kilometres below 0.01 light-years", () => {
    expect(rulerDistance(lightYearsToMeters(0.0059), "en")).toEqual({
      value: "55.8 billion",
      unit: "km",
    });
    expect(rulerDistance(384_400e3, "en")).toEqual({
      value: "384,000",
      unit: "km",
    });
  });
  it("uses the long compact form for millions", () => {
    expect(rulerDistance(lightYearsToMeters(2_537_000), "en")).toEqual({
      value: "2.54 million",
      unit: "ly",
    });
  });
});
