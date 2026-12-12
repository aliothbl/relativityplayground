import { Slider } from "radix-ui";
import { POSITION_MAX, type LogRange, positionToValue, tidy, valueToPosition } from "../../scenarios/gravity/scale";

/** Log-scale slider (gravity scale.ts) with a readout and shortcut buttons for exact values. */
export default function LogSlider({
  legend,
  label,
  readout,
  value,
  range,
  stops,
  stopsLabel,
  onChange,
  testId,
}: {
  legend: string;
  label: string;
  readout: string;
  value: number;
  range: LogRange;
  stops: ReadonlyArray<{ key: string; value: number; label: string }>;
  stopsLabel: string;
  onChange: (value: number) => void;
  testId: string;
}) {
  return (
    <fieldset className="space-y-3">
      <legend className="font-medium">{legend}</legend>
      <p className="text-lg font-semibold tabular-nums" data-testid={`${testId}-readout`}>
        {readout}
      </p>
      <Slider.Root
        min={0}
        max={POSITION_MAX}
        step={1}
        value={[Math.round(valueToPosition(value, range))]}
        onValueChange={([p]) => {
          if (p !== undefined) onChange(tidy(positionToValue(p, range), range));
        }}
        className="relative flex h-8 touch-none select-none items-center"
        data-testid={`${testId}-slider`}
      >
        <Slider.Track className="relative h-2 grow rounded-full bg-slate-300">
          <Slider.Range className="absolute h-full rounded-full bg-accent" />
        </Slider.Track>
        <Slider.Thumb
          aria-label={label}
          aria-valuetext={readout}
          className="block size-7 rounded-full border-2 border-accent bg-white shadow outline-offset-2"
          data-testid={`${testId}-thumb`}
        />
      </Slider.Root>
      <div role="group" aria-label={stopsLabel} className="flex flex-wrap gap-2">
        {stops.map((s) => (
          <button
            key={s.key}
            type="button"
            aria-pressed={s.value === value}
            onClick={() => onChange(s.value)}
            className="rounded-full border border-slate-300 px-3 py-1.5 text-sm aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-white"
            data-testid={`${testId}-stop-${s.key}`}
          >
            {s.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
