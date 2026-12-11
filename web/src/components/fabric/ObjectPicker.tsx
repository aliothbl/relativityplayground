import { ToggleGroup } from "radix-ui";
import { useId, useState } from "react";
import { formatNumber } from "../../lib/format";
import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import { EARTH_MASS, SUN_MASS } from "../../physics";
import { formatScientific, objectName } from "../../scenarios/fabric/labels";
import { PRESET_IDS, isPresetId } from "../../scenarios/fabric/presets";
import {
  type FabricObject,
  MAX_MASS_KG,
  MAX_RADIUS_KM,
  MIN_MASS_KG,
  type MassUnit,
  isValidMass,
  isValidRadiusKm,
  objectMass,
  objectRadiusKm,
} from "../../scenarios/fabric/state";

const CUSTOM = "custom";
const item =
  "rounded-full border border-slate-300 px-3 py-1.5 text-sm data-[state=on]:border-accent data-[state=on]:bg-accent data-[state=on]:text-white";
const field = "w-full rounded border border-slate-300 bg-transparent px-2 py-1.5";

/** A custom object seeded from the one on screen, in the unit that reads best. */
function customFrom(o: FabricObject): Extract<FabricObject, { kind: "custom" }> {
  if (o.kind === "custom") return o;
  const kg = objectMass(o);
  const massUnit: MassUnit = kg >= 0.01 * SUN_MASS ? "sun" : "earth";
  const mass = Number((kg / (massUnit === "sun" ? SUN_MASS : EARTH_MASS)).toPrecision(4));
  return { kind: "custom", mass, massUnit, radiusKm: objectRadiusKm(o) };
}

/** Presets plus a custom mass (Earth or Sun masses) and radius (km); invalid input never reaches the state. */
export default function ObjectPicker({
  value,
  onChange,
  locale,
}: {
  value: FabricObject;
  onChange: (o: FabricObject) => void;
  locale: Locale;
}) {
  const o = { locale };
  const id = useId();
  const custom = value.kind === "custom" ? value : customFrom(value);
  const [massText, setMassText] = useState(String(custom.mass));
  const [unit, setUnit] = useState<MassUnit>(custom.massUnit);
  const [radiusText, setRadiusText] = useState(String(custom.radiusKm ?? ""));

  // Keep the fields in step when the object changes from outside (URL load, preset click).
  const [seen, setSeen] = useState(value);
  if (seen !== value) {
    setSeen(value);
    const c = value.kind === "custom" ? value : customFrom(value);
    if (Number(massText) !== c.mass) setMassText(String(c.mass));
    setUnit(c.massUnit);
    if ((radiusText.trim() === "" ? null : Number(radiusText)) !== c.radiusKm) setRadiusText(String(c.radiusKm ?? ""));
  }

  const mass = Number(massText);
  const radius = Number(radiusText);
  const massInvalid = massText.trim() === "" || !isValidMass(mass, unit);
  // An empty radius is a black hole (no surface).
  const radiusInvalid = radiusText.trim() !== "" && !isValidRadiusKm(radius);

  function apply(nextMass: string, nextUnit: MassUnit, nextRadius: string) {
    const mv = Number(nextMass);
    const blackHole = nextRadius.trim() === "";
    const rv = Number(nextRadius);
    if (nextMass.trim() !== "" && isValidMass(mv, nextUnit) && (blackHole || isValidRadiusKm(rv))) {
      onChange({ kind: "custom", mass: mv, massUnit: nextUnit, radiusKm: blackHole ? null : rv });
    }
  }

  return (
    <fieldset className="space-y-3">
      <legend className="font-medium">{m.fabric_object_label({}, o)}</legend>
      <ToggleGroup.Root
        type="single"
        value={value.kind === "preset" ? value.id : CUSTOM}
        onValueChange={(next) => {
          if (isPresetId(next)) onChange({ kind: "preset", id: next });
          else if (next === CUSTOM) onChange(custom);
        }}
        className="flex flex-wrap gap-2"
        aria-label={m.fabric_object_label({}, o)}
      >
        {PRESET_IDS.map((p) => (
          <ToggleGroup.Item key={p} value={p} className={item} data-testid={`object-${p}`}>
            {objectName(p, locale)}
          </ToggleGroup.Item>
        ))}
        <ToggleGroup.Item value={CUSTOM} className={item} data-testid="object-custom">
          {m.fabric_obj_custom({}, o)}
        </ToggleGroup.Item>
      </ToggleGroup.Root>
      {value.kind === "custom" && (
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label htmlFor={`${id}-mass`} className="block text-sm">
              {m.fabric_custom_mass({}, o)}
            </label>
            <input
              id={`${id}-mass`}
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              value={massText}
              aria-invalid={massInvalid}
              aria-describedby={massInvalid ? `${id}-mass-err` : undefined}
              onChange={(e) => {
                setMassText(e.target.value);
                apply(e.target.value, unit, radiusText);
              }}
              className={field}
              data-testid="custom-mass"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor={`${id}-unit`} className="block text-sm">
              {m.fabric_custom_unit({}, o)}
            </label>
            <select
              id={`${id}-unit`}
              value={unit}
              onChange={(e) => {
                const next = e.target.value === "sun" ? "sun" : "earth";
                setUnit(next);
                apply(massText, next, radiusText);
              }}
              className={field}
              data-testid="custom-unit"
            >
              <option value="earth">{m.fabric_unit_earth({}, o)}</option>
              <option value="sun">{m.fabric_unit_sun({}, o)}</option>
            </select>
          </div>
          <div className="col-span-2 space-y-1">
            <label htmlFor={`${id}-radius`} className="block text-sm">
              {m.fabric_custom_radius({}, o)}
            </label>
            <input
              id={`${id}-radius`}
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              value={radiusText}
              aria-invalid={radiusInvalid}
              aria-describedby={radiusInvalid ? `${id}-radius-err` : undefined}
              onChange={(e) => {
                setRadiusText(e.target.value);
                apply(massText, unit, e.target.value);
              }}
              className={field}
              data-testid="custom-radius"
            />
          </div>
          {massInvalid && (
            <p id={`${id}-mass-err`} role="alert" className="col-span-2 text-sm text-red-700 dark:text-red-400">
              {m.fabric_custom_mass_invalid(
                {
                  min: formatScientific(MIN_MASS_KG, locale),
                  max: formatScientific(MAX_MASS_KG, locale),
                },
                o,
              )}
            </p>
          )}
          {radiusInvalid && (
            <p id={`${id}-radius-err`} role="alert" className="col-span-2 text-sm text-red-700 dark:text-red-400">
              {m.fabric_custom_radius_invalid({ max: formatNumber(MAX_RADIUS_KM, locale) }, o)}
            </p>
          )}
        </div>
      )}
    </fieldset>
  );
}
