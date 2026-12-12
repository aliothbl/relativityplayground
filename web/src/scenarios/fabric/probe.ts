/** Probe readouts for a point on the fabric; every value from web/src/physics (P-1). */
import { type Body, clockRate, escapeSpeed, schwarzschildRadius, secondsLostPerYear } from "../../physics";
import { innerRadius } from "./view";

export interface ProbeValues {
  /** Distance from the centre, m (clamped to the horizon of a black hole). */
  r: number;
  rate: number;
  lostPerYearS: number;
  /** m/s; null inside a body (the exterior formula does not apply there). */
  escape: number | null;
  /** Distance to the event horizon, m; null when the object is not a black hole. */
  horizon: number | null;
  inside: boolean;
}

export function probeValues(fraction: number, body: Body, extent: number): ProbeValues {
  const r = Math.max(fraction * extent, innerRadius(body));
  const radius = body.radius ?? null;
  const inside = radius !== null && r < radius;
  return {
    r,
    rate: clockRate(r, body),
    lostPerYearS: secondsLostPerYear(r, body),
    escape: inside ? null : escapeSpeed(r, { mass: body.mass }),
    horizon: radius === null ? r - schwarzschildRadius(body.mass) : null,
    inside,
  };
}
