import { ToggleGroup } from "radix-ui";
import { useId, useState } from "react";
import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import { destinationName, maxDistanceText } from "../../scenarios/space-trip/labels";
import { DESTINATION_IDS, isDestinationId } from "../../scenarios/space-trip/presets";
import { type Destination, type DistanceUnit, isValidDistance } from "../../scenarios/space-trip/state";

const CUSTOM = "custom";
const DEFAULT_CUSTOM: Destination = { kind: "custom", value: 10, unit: "ly" };

const item =
  "rounded-full border border-slate-300 px-3 py-1.5 text-sm data-[state=on]:border-accent data-[state=on]:bg-accent data-[state=on]:text-white";
const field = "w-full rounded border border-slate-300 bg-transparent px-2 py-1.5";

/** Preset destinations plus a custom distance (ly or km); invalid custom input never reaches the state. */
export default function DestinationPicker({
  value,
  onChange,
  locale,
}: {
  value: Destination;
  onChange: (d: Destination) => void;
  locale: Locale;
}) {
  const o = { locale };
  const id = useId();
  const custom = value.kind === "custom" ? value : undefined;
  // The text being typed is local, so "1." or "" can be edited without bouncing back.
  const [text, setText] = useState(custom ? String(custom.value) : "");
  const [unit, setUnit] = useState<DistanceUnit>(custom?.unit ?? "ly");
  const [invalid, setInvalid] = useState(false);
  const [lastCustom, setLastCustom] = useState<Destination>(custom ?? DEFAULT_CUSTOM);

  // Keep the field in step when the state changes from outside (URL load).
  const [seen, setSeen] = useState(value);
  if (seen !== value) {
    setSeen(value);
    if (value.kind === "custom" && Number(text) !== value.value) {
      setText(String(value.value));
      setInvalid(false);
    }
    if (value.kind === "custom") {
      setUnit(value.unit);
      setLastCustom(value); // re-selecting Custom later restores this distance (review 3.0 M-1)
    }
  }

  function selectGroup(next: string) {
    if (next === CUSTOM) {
      if (lastCustom.kind === "custom") {
        setText(String(lastCustom.value));
        setUnit(lastCustom.unit);
      }
      setInvalid(false);
      onChange(lastCustom);
    } else if (isDestinationId(next)) {
      onChange({ kind: "preset", id: next });
    } // "" = the active item was pressed again: keep the selection.
  }

  function commit(raw: string, u: DistanceUnit) {
    setUnit(u);
    const v = Number(raw);
    const ok = raw.trim() !== "" && isValidDistance(v, u);
    setInvalid(!ok);
    if (!ok) return;
    const next: Destination = { kind: "custom", value: v, unit: u };
    setLastCustom(next);
    onChange(next);
  }

  return (
    <fieldset className="space-y-3">
      <legend className="font-medium">{m.summary_destination({}, o)}</legend>
      <ToggleGroup.Root
        type="single"
        value={value.kind === "preset" ? value.id : CUSTOM}
        onValueChange={selectGroup}
        className="flex flex-wrap gap-2"
        data-testid="destination-picker"
      >
        {DESTINATION_IDS.map((d) => (
          <ToggleGroup.Item key={d} value={d} className={item} data-testid={`dest-${d}`}>
            {destinationName(d, locale)}
          </ToggleGroup.Item>
        ))}
        <ToggleGroup.Item value={CUSTOM} className={item} data-testid="dest-custom">
          {m.dest_custom({}, o)}
        </ToggleGroup.Item>
      </ToggleGroup.Root>
      {custom && (
        <div className="grid grid-cols-[1fr_auto] gap-2">
          <label className="text-sm" htmlFor={`${id}-dist`}>
            {m.custom_distance_label({}, o)}
          </label>
          <label className="text-sm" htmlFor={`${id}-unit`}>
            {m.custom_unit_label({}, o)}
          </label>
          <input
            id={`${id}-dist`}
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={text}
            aria-invalid={invalid}
            aria-describedby={invalid ? `${id}-err` : undefined}
            onChange={(e) => {
              setText(e.target.value);
              commit(e.target.value, unit);
            }}
            className={field}
            data-testid="custom-distance"
          />
          <select
            id={`${id}-unit`}
            value={unit}
            onChange={(e) => commit(text, e.target.value === "km" ? "km" : "ly")}
            className={field}
            data-testid="custom-unit"
          >
            <option value="ly">{m.unit_ly({}, o)}</option>
            <option value="km">{m.unit_km({}, o)}</option>
          </select>
          {invalid && (
            <p id={`${id}-err`} role="alert" className="col-span-2 text-sm text-red-700 dark:text-red-400">
              {m.custom_distance_invalid({ max: maxDistanceText(locale) }, o)}
            </p>
          )}
        </div>
      )}
    </fieldset>
  );
}
