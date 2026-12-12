import { describe, expect, it } from "vitest";
import { computeGravity } from "./compute";
import { gravityMath, rateArgument, texNumber } from "./explain";
import { formatRate, formatSpan } from "./labels";
import { PLACE_IDS } from "./presets";
import { DEFAULT_STATE } from "./state";

describe("texNumber", () => {
  it("writes 3 significant digits, scientific below 0.001", () => {
    expect(texNumber(0.990099, "en")).toBe("\\text{0.99}");
    expect(texNumber(1.39e-9, "en")).toBe("\\text{1.39} \\times 10^{-9}");
    expect(texNumber(9.996e-5, "en")).toBe("\\text{1} \\times 10^{-4}");
  });
});

describe("gravityMath", () => {
  it.each(PLACE_IDS)("%s: ends on the card's rate and far-away time, fed by the card's strings", (place) => {
    const s = { ...DEFAULT_STATE, place, bhDistance: 1.01, duration: 3600 };
    const r = computeGravity(s);
    const math = gravityMath(r, s.bhDistance, "en");
    const rate = formatRate(r.rate, r.deficit, "en");
    expect(math.rate.endsWith(`&= \\text{${rate}} \\end{aligned}`)).toBe(true);
    expect(math.far.endsWith(`&= \\text{${formatSpan(r.farS, "en")}} \\end{aligned}`)).toBe(true);
    expect(math.far).toContain(`\\frac{\\text{${formatSpan(r.youS, "en")}}}{\\text{${rate}}}`);
    expect(math.weak !== undefined).toBe(place === "iss" || place === "gps");
  });

  it("the substituted ratio reproduces the rate: √(1 − x)", () => {
    for (const place of PLACE_IDS) {
      const r = computeGravity({ ...DEFAULT_STATE, place, bhDistance: 3 });
      expect(Math.sqrt(1 - rateArgument(r, 3))).toBeCloseTo(r.rate, 12);
    }
  });

  it("orbits use the orbit formula and an ≈ weak-field line", () => {
    const r = computeGravity({ ...DEFAULT_STATE, place: "gps" });
    const math = gravityMath(r, 2, "en");
    expect(math.rate).toContain("\\frac{3 r_s}{2 r}");
    expect(math.weak).toContain("&\\approx 1 - \\frac{GM}{r c^2} - \\frac{v^2}{2 c^2}");
  });
});
