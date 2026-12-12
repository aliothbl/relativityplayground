/** Every case in python/test-vectors.json must match within the file's relative tolerance (P-2). */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  type Body,
  buchdahlRadius,
  clockRate,
  escapeSpeed,
  flammHeight,
  flammSlope,
  lightBending,
  schwarzschildRadius,
  secondsLostPerYear,
} from "./curvature";
import {
  dilatedTime,
  lorentzFactor,
  type Speed,
  tripTimes,
  twinAges,
} from "./special";

type Input = Record<string, number | boolean | string | undefined>;
interface Case {
  id: number;
  fn: string;
  input: Input;
  expected: Record<string, number>;
}
interface VectorFile {
  schema: string;
  tolerance: { relative: number };
  cases: Case[];
}

const path = fileURLToPath(
  new URL("../../../python/test-vectors.json", import.meta.url),
);
const doc = JSON.parse(readFileSync(path, "utf8")) as VectorFile;
const tol = doc.tolerance.relative;

function speedOf(input: Input): Speed {
  return input["beta"] !== undefined
    ? { beta: input["beta"] as number }
    : { gap: input["gap"] as number };
}

/** Curvature inputs: a missing `radius` is a black hole. */
function bodyOf(input: Input): Body {
  return {
    mass: input["mass"] as number,
    radius: (input["radius"] as number | undefined) ?? null,
  };
}

const RUNNERS: Record<string, (i: Input) => Record<string, number>> = {
  lorentz_factor: (i) => ({ gamma: lorentzFactor(speedOf(i)) }),
  dilated_time: (i) => ({
    time: dilatedTime(i["proper_time"] as number, speedOf(i)),
  }),
  trip_times: (i) => {
    const t = tripTimes(i["distance_m"] as number, speedOf(i), {
      roundTrip: i["round_trip"] as boolean,
    });
    return {
      earth_s: t.earth,
      traveler_s: t.traveler,
      difference_s: t.difference,
      gamma: t.gamma,
    };
  },
  twin_ages: (i) => {
    const a = twinAges(i["distance_m"] as number, speedOf(i), {
      travelerAge: i["traveler_age"] as number,
      stayAtHomeAge: i["stay_at_home_age"] as number,
    });
    return { traveler: a.traveler, stay_at_home: a.stayAtHome };
  },
  schwarzschild_radius: (i) => ({
    r_s: schwarzschildRadius(i["mass"] as number),
  }),
  buchdahl_radius: (i) => ({ radius: buchdahlRadius(i["mass"] as number) }),
  flamm_height: (i) => ({ z: flammHeight(i["r"] as number, bodyOf(i)) }),
  flamm_slope: (i) => ({ slope: flammSlope(i["r"] as number, bodyOf(i)) }),
  clock_rate: (i) => ({ rate: clockRate(i["r"] as number, bodyOf(i)) }),
  seconds_lost_per_year: (i) => ({
    seconds: secondsLostPerYear(i["r"] as number, bodyOf(i)),
  }),
  escape_speed: (i) => ({
    speed: escapeSpeed(i["r"] as number, { mass: i["mass"] as number }),
  }),
  light_bending: (i) => ({
    angle: lightBending(i["b"] as number, { mass: i["mass"] as number }),
  }),
};

/**
 * Library functions whose TypeScript mirror is not built yet. Listing them is explicit and
 * temporary: SPEC-20261212-1819-web-gravity-mirror adds runners and empties this set.
 */
const PENDING_MIRROR = new Set([
  "circular_orbit_speed",
  "orbit_clock_rate",
  "weak_field_terms",
  "drift_per_day",
  "gps_drift",
]);

function relErr(actual: number, expected: number): number {
  if (actual === expected) return 0;
  return (
    Math.abs(actual - expected) / Math.max(Math.abs(expected), Number.MIN_VALUE)
  );
}

describe("test vectors", () => {
  it("uses the known schema and has enough cases", () => {
    expect(doc.schema).toBe("relativity-playground/test-vectors@1");
    expect(doc.cases.length).toBeGreaterThanOrEqual(200);
    const fns = new Set(doc.cases.map((c) => c.fn));
    const pending = [...PENDING_MIRROR];
    expect(
      pending.filter((fn) => fn in RUNNERS),
      "pending functions that already have a runner",
    ).toEqual([]);
    expect(
      pending.filter((fn) => !fns.has(fn)),
      "pending functions not in the vectors",
    ).toEqual([]);
    expect(fns).toEqual(new Set([...Object.keys(RUNNERS), ...pending]));
  });

  const mirrored = doc.cases.filter((c) => !PENDING_MIRROR.has(c.fn));
  it.each(mirrored.map((c) => [c.id, c.fn, c] as const))(
    "case %i %s",
    (_id, fn, c) => {
      const run = RUNNERS[fn];
      if (!run) throw new Error(`no TypeScript mirror for ${fn}`);
      const actual = run(c.input);
      for (const [key, expected] of Object.entries(c.expected)) {
        const got = actual[key];
        expect(got, key).toBeTypeOf("number");
        expect(
          relErr(got as number, expected),
          `${key}: got ${got}, expected ${expected}`,
        ).toBeLessThanOrEqual(tol);
      }
    },
  );
});
