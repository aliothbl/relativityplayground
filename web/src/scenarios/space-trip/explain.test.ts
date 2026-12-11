import { describe, expect, it } from "vitest";
import { LIGHT_YEAR } from "../../physics";
import { computeTrip } from "./compute";
import { formatDuration } from "./duration";
import { distanceParts, formatBeta, formatGamma, mathSteps, mathValues, texText } from "./explain";
import { DEFAULT_STATE } from "./state";

describe("explain helpers", () => {
  it("formats β without rounding near-c speeds to 1", () => {
    expect(formatBeta(0.5, "en")).toBe("0.5");
    expect(formatBeta(1e-9, "en")).toBe("0.999999999");
    expect(formatBeta(1e-6, "en")).toBe("0.999999");
  });

  it("formats γ with 7 significant digits", () => {
    expect(formatGamma(1.1547005383792517, "en")).toBe("1.154701");
  });

  it("picks light-years from 0.01 ly up, kilometres below", () => {
    expect(distanceParts(4.24 * LIGHT_YEAR, "en")).toEqual({ value: "4.24", unit: "ly" });
    expect(distanceParts(384_400_000, "en")).toEqual({ value: "384,400", unit: "km" });
  });

  it("escapes TeX specials inside \\text", () => {
    expect(texText("1,000 years")).toBe("1,000 years");
    expect(texText("50% {a}_b")).toBe("50\\% \\{a\\}\\_b");
    expect(texText("a\\b^c~")).toBe("a\\textbackslash{}b\\textasciicircum{}c\\textasciitilde{}");
  });

  it("substitutes the very strings the results card shows", () => {
    const r = computeTrip(DEFAULT_STATE);
    const v = mathValues(r, DEFAULT_STATE.gap, "4.24 light-years", "en");
    expect(v).toEqual({
      beta: "0.5",
      gamma: formatGamma(r.gamma, "en"),
      distance: "4.24 light-years",
      earth: formatDuration(r.earthS, "en"),
      traveler: formatDuration(r.travelerS, "en"),
    });
    const s = mathSteps(v, false);
    expect(s.gamma).toContain(`\\text{${v.gamma}}`);
    expect(s.earth).toContain(`\\text{${v.earth}}`);
    expect(s.earth).toContain("\\frac{d}{\\beta c}");
    expect(s.traveler).toContain(`\\text{${v.traveler}}`);
  });

  it("doubles the path on round trips", () => {
    const r = computeTrip({ ...DEFAULT_STATE, roundTrip: true });
    const s = mathSteps(mathValues(r, 0.5, "4.24 light-years", "en"), true);
    expect(s.earth).toContain("\\frac{2d}{\\beta c}");
    expect(s.earth).toContain("2 \\times \\text{4.24 light-years}");
  });
});
