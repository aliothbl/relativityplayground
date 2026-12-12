/**
 * The 5-step "Start here" tour (SPEC space-trip-explain-tour): each step sets a scenario, the last
 * hands control back to the user. Tour state lives only in this browser's localStorage (P-5).
 */
import { SPEED_STOPS } from "./presets";
import { DEFAULT_AGE, type ScenarioState } from "./state";

export const TOUR_STEP_IDS = ["mars", "proxima-half", "proxima-99", "twins", "your-turn"] as const;
export type TourStepId = (typeof TOUR_STEP_IDS)[number];

const stopGap = (id: (typeof SPEED_STOPS)[number]["id"]): number => {
  const stop = SPEED_STOPS.find((s) => s.id === id);
  if (!stop) throw new Error(`unknown speed stop ${id}`);
  return stop.gap;
};

const ages = { traveler: DEFAULT_AGE, twin: DEFAULT_AGE };

/** Scenario each step shows; the last step keeps whatever is on screen (null). */
/** The tour sets the trip, never the "See it" tab the user is on. */
export type TourScenario = Omit<ScenarioState, "see" | "look">;

export const TOUR_SCENARIOS: Readonly<Record<TourStepId, TourScenario | null>> = {
  mars: { destination: { kind: "preset", id: "mars" }, gap: stopGap("parker"), roundTrip: false, ages },
  "proxima-half": { destination: { kind: "preset", id: "proxima" }, gap: 0.5, roundTrip: false, ages },
  "proxima-99": { destination: { kind: "preset", id: "proxima" }, gap: 0.01, roundTrip: false, ages },
  twins: { destination: { kind: "preset", id: "proxima" }, gap: 0.01, roundTrip: true, ages },
  "your-turn": null,
};

/** localStorage key (SPEC data model: `tourDone: boolean`). */
export const TOUR_DONE_KEY = "tourDone";

/** Storage may be unavailable (private mode, blocked cookies): then the tour is simply offered again. */
export function readTourDone(storage: Pick<Storage, "getItem"> | undefined): boolean {
  try {
    return storage?.getItem(TOUR_DONE_KEY) === "true";
  } catch {
    return false;
  }
}

export function writeTourDone(storage: Pick<Storage, "setItem"> | undefined): void {
  try {
    storage?.setItem(TOUR_DONE_KEY, "true");
  } catch {
    // Nothing to do: without storage the offer comes back next visit.
  }
}
