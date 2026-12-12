import { describe, expect, it } from "vitest";
import {
  band,
  colorName,
  VISIBLE_MAX_NM,
  VISIBLE_MIN_NM,
  wavelengthToRgb,
} from "./spectrum";

describe("band", () => {
  it("classifies the visible edges and both sides", () => {
    expect(band(VISIBLE_MIN_NM)).toBe("visible");
    expect(band(VISIBLE_MAX_NM)).toBe("visible");
    expect(band(379.9)).toBe("ultraviolet");
    expect(band(0.35)).toBe("ultraviolet");
    expect(band(750.1)).toBe("infrared");
    expect(band(707_000)).toBe("infrared");
  });
});

describe("wavelengthToRgb", () => {
  it("has a color exactly inside 380–750 nm and none outside", () => {
    expect(wavelengthToRgb(380)).not.toBeNull();
    expect(wavelengthToRgb(750)).not.toBeNull();
    expect(wavelengthToRgb(379.9)).toBeNull();
    expect(wavelengthToRgb(750.1)).toBeNull();
    expect(wavelengthToRgb(Number.NaN)).toBeNull();
  });
  it("450 nm is blue-dominant and 650 nm red-dominant", () => {
    const [r1, g1, b1] = wavelengthToRgb(450)!;
    expect(b1).toBeGreaterThan(Math.max(r1, g1));
    const [r2, g2, b2] = wavelengthToRgb(650)!;
    expect(r2).toBeGreaterThan(Math.max(g2, b2));
  });
  it("is full brightness mid-band and dimmer at the edges", () => {
    const sum = (nm: number) => wavelengthToRgb(nm)!.reduce((a, b) => a + b, 0);
    expect(sum(380)).toBeLessThan(sum(420));
    expect(sum(750)).toBeLessThan(sum(700));
    for (const nm of [380, 450, 500, 550, 600, 650, 700, 750]) {
      for (const c of wavelengthToRgb(nm)!) {
        expect(c).toBeGreaterThanOrEqual(0);
        expect(c).toBeLessThanOrEqual(255);
      }
    }
  });
});

describe("colorName", () => {
  it("names known points and nothing outside the band", () => {
    expect(colorName(420)).toBe("violet");
    expect(colorName(470)).toBe("blue");
    expect(colorName(487)).toBe("cyan");
    expect(colorName(499.9)).toBe("green");
    expect(colorName(530)).toBe("green");
    expect(colorName(580)).toBe("yellow");
    expect(colorName(610)).toBe("orange");
    expect(colorName(700)).toBe("red");
    expect(colorName(289)).toBeNull();
    expect(colorName(866)).toBeNull();
  });
});
