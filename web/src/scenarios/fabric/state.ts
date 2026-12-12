/**
 * Spacetime Fabric state and its URL codec (P-4), techspec § Data Models. Invalid fields fall back
 * per field; an unknown version falls back to the default scene.
 */
import { EARTH_MASS, SUN_MASS } from "../../physics";
import { type AnalogyObject, DEFAULT_ANALOGY, decodeAnalogy, encodeAnalogy } from "./analogy";
import { type Launch, decodeLaunch, encodeLaunch } from "./launch";
import { PRESETS, type PresetId, isPresetId } from "./presets";

export type MassUnit = "earth" | "sun";
export type FabricView = "real" | "analogy";
export type FabricObject =
  | { kind: "preset"; id: PresetId }
  /** `mass` in Earth or Sun masses; `radiusKm` null = black hole. */
  | { kind: "custom"; mass: number; massUnit: MassUnit; radiusKm: number | null };

export interface FabricState {
  object: FabricObject;
  /** Current radius after compressing (km); null = black hole. Never above the object's own radius. */
  radiusKm: number | null;
  /** Exaggeration as a power of ten (0–12); null = automatic for the object. */
  exaggeration: number | null;
  /** Probe position: distance as a fraction of the view's extent (0–1) and angle (rad). */
  probe: { r: number; angle: number };
  /** Real shape (one object, exact) or the labelled rubber-sheet analogy (up to 3 objects). */
  view: FabricView;
  /** The analogy's objects (1–3); kept while the Real view is shown. */
  analogy: readonly AnalogyObject[];
  /** Light ray or marble launched past the object (Real view); null = none. */
  launch: Launch | null;
}

export const STATE_VERSION = "1";
export const MAX_EXAGGERATION = 12;
/** Custom objects: 1e20 kg (a big asteroid) to 1e41 kg (a billion-sun black hole is 2e39). */
export const MIN_MASS_KG = 1e20;
export const MAX_MASS_KG = 1e41;
/** Custom radius up to 1e9 km (larger than any star). */
export const MAX_RADIUS_KM = 1e9;

export const DEFAULT_PROBE = Object.freeze({ r: 0.5, angle: Math.PI / 4 });

export function stateForPreset(id: PresetId): FabricState {
  return {
    object: { kind: "preset", id },
    radiusKm: PRESETS[id].radiusKm,
    exaggeration: null,
    probe: { ...DEFAULT_PROBE },
    view: "real",
    analogy: DEFAULT_ANALOGY,
    launch: null,
  };
}

const base = stateForPreset("earth");
export const DEFAULT_STATE: FabricState = Object.freeze({
  ...base,
  object: Object.freeze(base.object),
  probe: Object.freeze(base.probe),
}) as FabricState;

export const unitMass = (unit: MassUnit): number => (unit === "earth" ? EARTH_MASS : SUN_MASS);

/** Mass in kg. */
export function objectMass(o: FabricObject): number {
  return o.kind === "preset" ? PRESETS[o.id].mass : o.mass * unitMass(o.massUnit);
}

/** The object's own radius (top of the compress slider), km; null for a black hole. */
export function objectRadiusKm(o: FabricObject): number | null {
  return o.kind === "preset" ? PRESETS[o.id].radiusKm : o.radiusKm;
}

export const isValidMass = (value: number, unit: MassUnit): boolean => {
  if (!(Number.isFinite(value) && value > 0)) return false;
  const kg = value * unitMass(unit);
  return kg >= MIN_MASS_KG && kg <= MAX_MASS_KG;
};
export const isValidRadiusKm = (km: number): boolean => Number.isFinite(km) && km > 0 && km <= MAX_RADIUS_KM;

const finite = (s: string | null): number | undefined => {
  if (s === null || s.trim() === "") return undefined;
  const n = Number(s);
  return Number.isFinite(n) ? n : undefined;
};

export function encodeState(s: FabricState): URLSearchParams {
  const q = new URLSearchParams({ v: STATE_VERSION });
  const top = objectRadiusKm(s.object);
  if (s.object.kind === "preset") {
    q.set("o", s.object.id);
  } else {
    q.set("o", "custom");
    q.set("m", String(s.object.mass));
    q.set("mu", s.object.massUnit);
    q.set("r0", top === null ? "bh" : String(top));
  }
  if (s.radiusKm !== top) q.set("rk", s.radiusKm === null ? "bh" : String(s.radiusKm));
  if (s.exaggeration !== null) q.set("x", String(s.exaggeration));
  q.set("p", String(s.probe.r));
  q.set("pa", String(s.probe.angle));
  // Additive to v=1: links made before the Analogy view still decode (view = real).
  if (s.view === "analogy") q.set("view", "analogy");
  const a = encodeAnalogy(s.analogy);
  if (a !== encodeAnalogy(DEFAULT_ANALOGY)) q.set("a", a);
  encodeLaunch(s.launch, q);
  return q;
}

function decodeObject(q: URLSearchParams): FabricObject | undefined {
  const o = q.get("o");
  if (isPresetId(o)) return { kind: "preset", id: o };
  if (o === "custom") {
    const mass = finite(q.get("m"));
    const unit = q.get("mu");
    const r0 = q.get("r0");
    const radius = r0 === "bh" ? null : finite(r0);
    if (
      mass !== undefined &&
      (unit === "earth" || unit === "sun") &&
      isValidMass(mass, unit) &&
      (radius === null || (radius !== undefined && isValidRadiusKm(radius)))
    ) {
      return { kind: "custom", mass, massUnit: unit, radiusKm: radius };
    }
  }
  return undefined;
}

export function decodeState(q: URLSearchParams): FabricState {
  if (q.get("v") !== STATE_VERSION) return stateForPreset("earth");
  const decoded = decodeObject(q);
  const object = decoded ?? DEFAULT_STATE.object;
  const top = objectRadiusKm(object);
  const rkText = q.get("rk");
  const rk = finite(rkText);
  // Compressing only shrinks: a radius above the object's own falls back to it. An unreadable
  // object falls back to the default one at its own radius (the rk belonged to the other object).
  let radiusKm = top;
  if (decoded !== undefined && top !== null) {
    if (rkText === "bh") radiusKm = null;
    else if (rk !== undefined && rk > 0 && rk <= top) radiusKm = rk;
  }
  const x = finite(q.get("x"));
  const p = finite(q.get("p"));
  const pa = finite(q.get("pa"));
  return {
    object,
    radiusKm,
    exaggeration: x !== undefined && Number.isInteger(x) && x >= 0 && x <= MAX_EXAGGERATION ? x : null,
    probe: {
      r: p !== undefined && p >= 0 && p <= 1 ? p : DEFAULT_PROBE.r,
      angle: pa !== undefined && Math.abs(pa) <= 2 * Math.PI ? pa : DEFAULT_PROBE.angle,
    },
    view: q.get("view") === "analogy" ? "analogy" : "real",
    analogy: decodeAnalogy(q.get("a")) ?? DEFAULT_ANALOGY,
    launch: decodeLaunch(q),
  };
}
