/**
 * The Didactic Lab trail (docs/didactic-lab-spec.md): seven modules in a suggested order, any of
 * them openable directly. A module joins the trail page when its own SPEC ships it
 * (`shipped: true`); until then it is hidden.
 */

export const LAB_MODULE_IDS = [
  "train-light",
  "light-clock",
  "simultaneity",
  "twins-live",
  "minkowski",
  "starflight",
  "general-relativity",
] as const;
export type LabModuleId = (typeof LAB_MODULE_IDS)[number];

export interface LabModule {
  id: LabModuleId;
  /** Place on the trail, 1–7. */
  n: number;
  shipped: boolean;
}

/** A module joins the public trail in its delivery's launch SPEC (from 3B on; 3A modules in their own). */
const SHIPPED: ReadonlySet<LabModuleId> = new Set<LabModuleId>([
  "train-light",
  "light-clock",
  // "simultaneity", "twins-live" and "minkowski" are built but join the public trail with
  // delivery 3B (SPEC lab-3b-launch).
]);

export const LAB_MODULES: readonly LabModule[] = LAB_MODULE_IDS.map(
  (id, i) => ({
    id,
    n: i + 1,
    shipped: SHIPPED.has(id),
  }),
);

export const shippedModules = () => LAB_MODULES.filter((mod) => mod.shipped);

/** Path of a module page, without the locale prefix. */
export const modulePath = (id: LabModuleId): string => `/lab/${id}/`;
