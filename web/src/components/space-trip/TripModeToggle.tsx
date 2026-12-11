import { ToggleGroup } from "radix-ui";
import { useId, useState } from "react";
import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import { MAX_AGE, isValidAge } from "../../scenarios/space-trip/state";

type Ages = { traveler: number; twin: number };

const item =
  "rounded-full border border-slate-300 px-3 py-1.5 text-sm data-[state=on]:border-accent data-[state=on]:bg-accent data-[state=on]:text-white";

function AgeInput({
  label,
  value,
  onChange,
  testId,
  locale,
}: {
  label: string;
  value: number;
  onChange: (age: number) => void;
  testId: string;
  locale: Locale;
}) {
  const id = useId();
  const [text, setText] = useState(String(value));
  const [seen, setSeen] = useState(value);
  if (seen !== value) {
    setSeen(value);
    if (Number(text) !== value) setText(String(value));
  }
  const n = Number(text);
  const invalid = text.trim() === "" || !isValidAge(n);
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm">
        {label}
      </label>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min="0"
        max={MAX_AGE}
        step="1"
        value={text}
        aria-invalid={invalid}
        aria-describedby={invalid ? `${id}-err` : undefined}
        onChange={(e) => {
          setText(e.target.value);
          const v = Number(e.target.value);
          if (e.target.value.trim() !== "" && isValidAge(v)) onChange(v);
        }}
        className="w-24 rounded border border-slate-300 bg-transparent px-2 py-1.5"
        data-testid={testId}
      />
      {invalid && (
        <p id={`${id}-err`} role="alert" className="text-sm text-red-700 dark:text-red-400">
          {m.age_invalid({}, { locale })}
        </p>
      )}
    </div>
  );
}

/** One way / round trip; a round trip reveals both starting ages (twin paradox). */
export default function TripModeToggle({
  roundTrip,
  ages,
  onRoundTrip,
  onAges,
  locale,
}: {
  roundTrip: boolean;
  ages: Ages;
  onRoundTrip: (rt: boolean) => void;
  onAges: (ages: Ages) => void;
  locale: Locale;
}) {
  const o = { locale };
  return (
    <fieldset className="space-y-3">
      <legend className="font-medium">{m.trip_mode_label({}, o)}</legend>
      <ToggleGroup.Root
        type="single"
        value={roundTrip ? "round" : "one-way"}
        onValueChange={(v) => {
          if (v) onRoundTrip(v === "round");
        }}
        aria-label={m.trip_mode_label({}, o)}
        className="flex gap-2"
        data-testid="trip-mode"
      >
        <ToggleGroup.Item value="one-way" className={item} data-testid="trip-one-way">
          {m.trip_one_way({}, o)}
        </ToggleGroup.Item>
        <ToggleGroup.Item value="round" className={item} data-testid="trip-round">
          {m.trip_round({}, o)}
        </ToggleGroup.Item>
      </ToggleGroup.Root>
      {roundTrip && (
        <div className="flex flex-wrap gap-4">
          <AgeInput
            label={m.age_traveler({}, o)}
            value={ages.traveler}
            onChange={(traveler) => onAges({ ...ages, traveler })}
            testId="age-traveler"
            locale={locale}
          />
          <AgeInput
            label={m.age_twin({}, o)}
            value={ages.twin}
            onChange={(twin) => onAges({ ...ages, twin })}
            testId="age-twin"
            locale={locale}
          />
        </div>
      )}
    </fieldset>
  );
}
