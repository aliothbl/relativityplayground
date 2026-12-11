import { describe, expect, it } from "vitest";
import { JULIAN_YEAR } from "../../physics";
import { comparisonText, destinationLabel, destinationName, maxDistanceText } from "./labels";
import { DESTINATION_IDS } from "./presets";

describe("labels", () => {
  it("names every preset destination", () => {
    for (const id of DESTINATION_IDS) expect(destinationName(id, "en")).not.toBe("");
    expect(destinationName("galactic-center", "en")).toBe("Galactic Center");
  });
  it("formats custom distances through Intl", () => {
    expect(destinationLabel({ kind: "custom", value: 12_000, unit: "ly" }, "en")).toBe("12,000 light-years");
    expect(destinationLabel({ kind: "custom", value: 3.5, unit: "km" }, "en")).toBe("3.5 km");
  });
  it("states the custom distance limit in words", () => {
    expect(maxDistanceText("en")).toBe("100 billion");
  });
});

describe("comparisonText", () => {
  it("counts skipped birthdays with plural rules", () => {
    expect(comparisonText({ kind: "birthdays", count: 1 }, "en")).toBe("That's 1 birthday you skipped.");
    expect(comparisonText({ kind: "birthdays", count: 3 }, "en")).toBe("That's 3 birthdays you skipped.");
    expect(comparisonText({ kind: "birthdays", count: 12_000 }, "en")).toBe("That's 12,000 birthdays you skipped.");
  });
  it("says how far the clock is behind under a year", () => {
    expect(comparisonText({ kind: "behind", seconds: 0.5 * JULIAN_YEAR / 365.25 }, "en")).toBe(
      "Your clock is 12 hours behind the clocks on Earth.",
    );
  });
});
