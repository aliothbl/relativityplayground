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
  addVelocities,
  beaming,
  elevatorLightDrop,
  lightClock,
  lorentzEvent,
  newtonShortfall,
  simultaneityOffset,
  spacetimeInterval,
} from "./kinematics";
import {
  circularOrbitSpeed,
  driftPerDay,
  gpsDrift,
  orbitClockRate,
  weakFieldTerms,
} from "./gravity";
import {
  aberrationAngle,
  contractedLength,
  dilatedTime,
  dopplerFactor,
  lorentzFactor,
  observedWavelength,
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
  circular_orbit_speed: (i) => ({
    speed: circularOrbitSpeed(i["r"] as number, { mass: i["mass"] as number }),
  }),
  orbit_clock_rate: (i) => ({
    rate: orbitClockRate(i["r"] as number, { mass: i["mass"] as number }),
  }),
  weak_field_terms: (i) => {
    const w = weakFieldTerms(i["r"] as number, i["v"] as number, {
      mass: i["mass"] as number,
    });
    return { gravity: w.gravity, speed: w.speed, total: w.total };
  },
  drift_per_day: (i) => ({
    seconds: driftPerDay(i["rate_a"] as number, i["rate_b"] as number),
  }),
  contracted_length: (i) => ({
    length: contractedLength(i["length"] as number, speedOf(i)),
  }),
  doppler_factor: (i) => ({
    factor: dopplerFactor(i["theta"] as number, speedOf(i)),
  }),
  observed_wavelength: (i) => ({
    wavelength: observedWavelength(
      i["wavelength"] as number,
      i["theta"] as number,
      speedOf(i),
    ),
  }),
  add_velocities: (i) => ({
    w: addVelocities(i["u"] as number, i["v"] as number),
    shortfall: newtonShortfall(i["u"] as number, i["v"] as number),
  }),
  light_clock: (i) => {
    const k = lightClock(i["mirror_distance"] as number, speedOf(i));
    return {
      proper_tick: k.properTick,
      observed_tick: k.observedTick,
      gamma: k.gamma,
      rest_leg: k.restLeg,
      travel_leg: k.travelLeg,
      path: k.path,
    };
  },
  lorentz_event: (i) => {
    const [x, t] = lorentzEvent(i["x"] as number, i["t"] as number, speedOf(i));
    return { x, t };
  },
  simultaneity_offset: (i) => ({
    dt: simultaneityOffset(i["proper_length"] as number, speedOf(i)),
  }),
  beaming: (i) => ({ boost: beaming(i["theta"] as number, speedOf(i)) }),
  // web/physics/elevator-mirror
  elevator_light_drop: (i) => ({
    drop: elevatorLightDrop(i["width"] as number, i["acceleration"] as number),
  }),
  spacetime_interval: (i) => ({
    interval: spacetimeInterval(i["dx"] as number, i["dt"] as number),
  }),
  aberration_angle: (i) => ({
    theta: aberrationAngle(i["theta"] as number, speedOf(i)),
  }),
  gps_drift: () => {
    const d = gpsDrift();
    return {
      gravity_us: d.gravity,
      speed_us: d.speed,
      net_us: d.net,
      position_error_m: d.positionError,
    };
  },
};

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
    expect(new Set(doc.cases.map((c) => c.fn))).toEqual(
      new Set(Object.keys(RUNNERS)),
    );
  });

  it.each(doc.cases.map((c) => [c.id, c.fn, c] as const))(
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
