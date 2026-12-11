import { Slider } from "radix-ui";
import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import { formatFactor } from "../../scenarios/fabric/labels";

/** Depth exaggeration in powers of ten, capped by the view (view.maxExaggeration); factor always on screen. */
export default function ExaggerationSlider({
  value,
  max,
  onChange,
  locale,
}: {
  value: number;
  max: number;
  onChange: (exponent: number) => void;
  locale: Locale;
}) {
  const o = { locale };
  const readout =
    value === 0 ? m.fabric_true_scale({}, o) : m.fabric_exaggeration_value({ factor: formatFactor(value, locale) }, o);
  return (
    <div className="space-y-2">
      <p className="font-medium">{m.fabric_exaggeration_label({}, o)}</p>
      {max > 0 && (
        <Slider.Root
          min={0}
          max={max}
          step={1}
          value={[value]}
          onValueChange={([v]) => {
            if (v !== undefined) onChange(v);
          }}
          className="relative flex h-8 touch-none select-none items-center"
          data-testid="exaggeration-slider"
        >
          <Slider.Track className="relative h-2 grow rounded-full bg-slate-300">
            <Slider.Range className="absolute h-full rounded-full bg-accent" />
          </Slider.Track>
          <Slider.Thumb
            aria-label={m.fabric_exaggeration_label({}, o)}
            aria-valuetext={readout}
            className="block size-7 rounded-full border-2 border-accent bg-white shadow outline-offset-2"
            data-testid="exaggeration-thumb"
          />
        </Slider.Root>
      )}
      <p className="tabular-nums" data-testid="exaggeration-readout">
        {readout}
      </p>
    </div>
  );
}
