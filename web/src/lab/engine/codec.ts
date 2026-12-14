/**
 * Lab URL state (SPEC lab-engine): the whole scene lives in the query, like the scenarios
 * (`v=1`). Common keys: `s` step, `a` answer, `f` frame, `r` rate, `t` paused time; each module
 * adds its own numeric params. Unknown or invalid values fall back to defaults, never throw.
 */
import { type Rate, isRate } from "./clock";
import { type FlowState, type Step, isStep } from "./flow";

export const LAB_URL_VERSION = "1";

export interface LabState<P extends Record<string, number>> {
  flow: FlowState;
  /** Index into the module's frames (0 = the first, e.g. "platform"). */
  frame: number;
  rate: Rate;
  /** Paused time to reopen at, s (null = start). */
  t: number | null;
  params: P;
}

export interface ParamSpec {
  min: number;
  max: number;
  /** Default when missing or invalid. */
  def: number;
}

export function encodeLab<P extends Record<string, number>>(
  state: LabState<P>,
  specs: Record<keyof P & string, ParamSpec>,
): string {
  const q = new URLSearchParams({ v: LAB_URL_VERSION, s: state.flow.step });
  if (state.flow.answer !== null) q.set("a", String(state.flow.answer));
  if (state.frame !== 0) q.set("f", String(state.frame));
  if (state.rate !== 1) q.set("r", String(state.rate));
  if (state.t !== null) q.set("t", String(round(state.t)));
  for (const key of Object.keys(specs) as (keyof P & string)[]) {
    const value = state.params[key] as number;
    if (value !== specs[key].def) q.set(key, String(round(value)));
  }
  return `?${q.toString()}`;
}

export function decodeLab<P extends Record<string, number>>(
  search: string,
  specs: Record<keyof P & string, ParamSpec>,
  frames: number,
): LabState<P> {
  const q = new URLSearchParams(search);
  const known = q.get("v") === LAB_URL_VERSION;
  const s = known ? q.get("s") : null;
  const step: Step = isStep(s) ? s : "question";
  const a = num(q.get("a"));
  const answer =
    step !== "question" && a !== null && Number.isInteger(a) && a >= 0
      ? a
      : null;
  const f = num(q.get("f"));
  const r = num(q.get("r"));
  const t = num(q.get("t"));
  const params = {} as P;
  for (const key of Object.keys(specs) as (keyof P & string)[]) {
    const { min, max, def } = specs[key];
    const v = known ? num(q.get(key)) : null;
    (params as Record<string, number>)[key] =
      v !== null && v >= min && v <= max ? v : def;
  }
  return {
    // A reveal needs an answer; without one the link reopens at the prediction.
    flow: {
      step: step === "reveal" && answer === null ? "predict" : step,
      answer,
    },
    frame:
      known && f !== null && Number.isInteger(f) && f >= 0 && f < frames
        ? f
        : 0,
    rate: known && r !== null && isRate(r) ? r : 1,
    t: known && t !== null && t >= 0 ? t : null,
    params,
  };
}

const num = (s: string | null): number | null => {
  if (s === null || s.trim() === "") return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
};

/** Short, stable numbers in links (9 significant digits). */
const round = (x: number): number => Number(x.toPrecision(9));
