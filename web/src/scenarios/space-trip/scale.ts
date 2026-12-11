/**
 * Slider position ↔ speed (as gap = 1 − β), techspec § Data Models.
 * Positions 0–500: log10 β from −7 to log10 0.5. Positions 500–1000: log10 gap from log10 0.5 to −6.
 * The halves meet at β = 0.5. Monotonic: a higher position is always faster (smaller gap).
 */
export const POSITION_MAX = 1000;
const MID = POSITION_MAX / 2;
const LOG_BETA_MIN = -7; // β = 1e-7 ≈ 108 km/h: a trip needs a speed above zero
const LOG_HALF = Math.log10(0.5);
const LOG_GAP_MIN = -6; // 99.9999% of c, the slider maximum
export const GAP_MIN = 1e-6;

export function positionToGap(position: number): number {
  const p = Math.min(Math.max(position, 0), POSITION_MAX);
  if (p >= POSITION_MAX) return GAP_MIN;
  if (p === MID) return 0.5;
  if (p < MID) {
    const logBeta = LOG_BETA_MIN + (p / MID) * (LOG_HALF - LOG_BETA_MIN);
    return 1 - 10 ** logBeta;
  }
  return 10 ** (LOG_HALF + ((p - MID) / MID) * (LOG_GAP_MIN - LOG_HALF));
}

export function gapToPosition(gap: number): number {
  if (gap >= 0.5) {
    const beta = 1 - gap;
    if (beta <= 0) return 0;
    const p = ((Math.log10(beta) - LOG_BETA_MIN) / (LOG_HALF - LOG_BETA_MIN)) * MID;
    return Math.min(Math.max(p, 0), MID);
  }
  const p = MID + ((Math.log10(gap) - LOG_HALF) / (LOG_GAP_MIN - LOG_HALF)) * MID;
  return Math.min(Math.max(p, MID), POSITION_MAX);
}

/** Slider positions within this distance of a labelled stop snap to the stop's exact gap. */
export const SNAP_RADIUS = 6;

/**
 * Position → gap, snapping to the nearest labelled stop when close enough (exact 50%, 90%, 99%…).
 * With `fromGap` (the current speed) only stops strictly beyond it in the direction of the move
 * snap, so a one-step keyboard move away from a stop is never pulled back onto it (review 3.0 H-1).
 */
export function positionToGapSnapped(
  position: number,
  stops: ReadonlyArray<{ gap: number }>,
  fromGap?: number,
): number {
  const faster = fromGap === undefined ? undefined : position > gapToPosition(fromGap);
  let best: { gap: number; dist: number } | undefined;
  for (const s of stops) {
    if (fromGap !== undefined && (faster ? s.gap >= fromGap : s.gap <= fromGap)) continue;
    const dist = Math.abs(gapToPosition(s.gap) - position);
    if (dist <= SNAP_RADIUS && (!best || dist < best.dist)) best = { gap: s.gap, dist };
  }
  return best ? best.gap : positionToGap(position);
}
