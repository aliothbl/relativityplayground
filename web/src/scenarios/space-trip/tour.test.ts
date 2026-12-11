import { describe, expect, it } from "vitest";
import { computeTrip } from "./compute";
import { isValidGap } from "./state";
import { TOUR_DONE_KEY, TOUR_SCENARIOS, TOUR_STEP_IDS, readTourDone, writeTourDone } from "./tour";

class MemoryStorage {
  data = new Map<string, string>();
  getItem(k: string) {
    return this.data.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.data.set(k, v);
  }
}

describe("tour", () => {
  it("has 5 steps ending in the user's turn", () => {
    expect(TOUR_STEP_IDS).toHaveLength(5);
    expect(TOUR_STEP_IDS.at(-1)).toBe("your-turn");
    expect(TOUR_SCENARIOS["your-turn"]).toBeNull();
  });

  it("walks Mars → Proxima 50% → 99% → twins with valid states", () => {
    const states = TOUR_STEP_IDS.map((id) => TOUR_SCENARIOS[id]).filter((s) => s !== null);
    expect(states.map((s) => (s.destination.kind === "preset" ? s.destination.id : "custom"))).toEqual([
      "mars",
      "proxima",
      "proxima",
      "proxima",
    ]);
    expect(states.map((s) => s.gap).slice(1)).toEqual([0.5, 0.01, 0.01]);
    expect(states.map((s) => s.roundTrip)).toEqual([false, false, false, true]);
    for (const s of states) expect(isValidGap(s.gap)).toBe(true);
    // Mars at probe speed: the clocks drift by under a second, the point of step 1.
    expect(computeTrip(states[0]!).differenceS).toBeLessThan(1);
    // The twin step ends with the stay-at-home twin older.
    const twins = computeTrip(states[3]!);
    expect(twins.ages!.twin).toBeGreaterThan(twins.ages!.traveler);
  });

  it("remembers dismissal in storage and tolerates missing or failing storage", () => {
    const s = new MemoryStorage();
    expect(readTourDone(s)).toBe(false);
    writeTourDone(s);
    expect(s.getItem(TOUR_DONE_KEY)).toBe("true");
    expect(readTourDone(s)).toBe(true);
    expect(readTourDone(undefined)).toBe(false);
    const broken = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    };
    expect(readTourDone(broken)).toBe(false);
    expect(() => writeTourDone(broken)).not.toThrow();
  });
});
