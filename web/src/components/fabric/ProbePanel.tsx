import { Slider } from "radix-ui";
import { useId } from "react";
import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import { formatDistance, formatRate, formatSpeed } from "../../scenarios/fabric/labels";
import type { ProbeValues } from "../../scenarios/fabric/probe";
import { formatDuration } from "../../scenarios/space-trip/duration";
import { JULIAN_YEAR } from "../../physics";

const STEPS = 1000;

/** Probe distance slider and its readouts (all from web/src/physics via probe.ts). */
export default function ProbePanel({
  fraction,
  values,
  onFraction,
  locale,
}: {
  fraction: number;
  values: ProbeValues;
  onFraction: (fraction: number) => void;
  locale: Locale;
}) {
  const o = { locale };
  const headingId = useId();
  const speed = values.escape === null ? null : formatSpeed(values.escape, locale);
  const rows = [
    { label: m.fabric_probe_distance({}, o), value: formatDistance(values.r, locale), id: "probe-distance" },
    {
      label: m.fabric_probe_rate({}, o),
      value: formatRate(values.rate, values.lostPerYearS / JULIAN_YEAR, locale),
      id: "probe-rate",
    },
    { label: m.fabric_probe_lost({}, o), value: formatDuration(values.lostPerYearS, locale), id: "probe-lost" },
    {
      label: m.fabric_probe_escape({}, o),
      value:
        speed === null
          ? m.fabric_probe_escape_inside({}, o)
          : speed.kind === "c"
            ? m.fabric_probe_escape_c({ percent: speed.value }, o)
            : speed.value,
      id: "probe-escape",
    },
    {
      label: m.fabric_probe_horizon({}, o),
      value: values.horizon === null ? m.fabric_probe_no_horizon({}, o) : formatDistance(values.horizon, locale),
      id: "probe-horizon",
    },
  ];
  const readout = formatDistance(values.r, locale);
  return (
    <section aria-labelledby={headingId} className="space-y-3 rounded-lg border border-slate-300 p-4" data-testid="probe">
      <h2 id={headingId} className="text-lg font-semibold">
        {m.fabric_probe_heading({}, o)}
      </h2>
      <Slider.Root
        min={0}
        max={STEPS}
        step={1}
        value={[Math.round(fraction * STEPS)]}
        onValueChange={([p]) => {
          if (p !== undefined) onFraction(p / STEPS);
        }}
        className="relative flex h-8 touch-none select-none items-center"
        data-testid="probe-slider"
      >
        <Slider.Track className="relative h-2 grow rounded-full bg-slate-300">
          <Slider.Range className="absolute h-full rounded-full bg-accent" />
        </Slider.Track>
        <Slider.Thumb
          aria-label={m.fabric_probe_label({}, o)}
          aria-valuetext={readout}
          className="block size-7 rounded-full border-2 border-accent bg-white shadow outline-offset-2"
          data-testid="probe-thumb"
        />
      </Slider.Root>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-1">
        {rows.map((r) => (
          <div key={r.id} className="contents">
            <dt className="font-medium">{r.label}</dt>
            <dd className="tabular-nums break-words" data-testid={r.id}>
              {r.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
