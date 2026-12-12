import type { ReactNode } from "react";
import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import type { Combined, GravityResult } from "../../scenarios/gravity/compute";
import { formatRate, formatSpan, slowdownText } from "../../scenarios/gravity/labels";

function signed(seconds: number, locale: Locale): string {
  const time = formatSpan(Math.abs(seconds), locale);
  return seconds >= 0 ? m.gravity_gains({ time }, { locale }) : m.gravity_loses({ time }, { locale });
}

/** Orbit clock vs sea level: the gravity effect, the speed effect and the net, over the stay. */
function CombinedBreakdown({ combined, locale }: { combined: Combined; locale: Locale }) {
  const o = { locale };
  const rows = [
    { label: m.gravity_combined_gravity({}, o), seconds: combined.gravityS, testId: "combined-gravity" },
    { label: m.gravity_combined_speed({}, o), seconds: combined.speedS, testId: "combined-speed" },
    { label: m.gravity_combined_net({}, o), seconds: combined.netS, testId: "combined-net" },
  ];
  return (
    <section aria-labelledby="combined-heading" className="space-y-2" data-testid="combined">
      <h3 id="combined-heading" className="font-semibold">
        {m.gravity_combined_heading({}, o)}
      </h3>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
        {rows.map((r) => (
          <div key={r.testId} className="contents">
            <dt className="font-medium">{r.label}</dt>
            <dd className="tabular-nums" data-testid={r.testId} data-seconds={r.seconds}>
              {signed(r.seconds, locale)}
            </dd>
          </div>
        ))}
      </dl>
      <p data-testid="combined-verdict">
        {combined.netS >= 0 ? m.gravity_combined_gravity_wins({}, o) : m.gravity_combined_speed_wins({}, o)}
      </p>
    </section>
  );
}

/** Your time, the far-away time, the difference, your clock's rate and how much slower it ticks. */
export default function GravityResults({
  result,
  place,
  locale,
  children,
}: {
  result: GravityResult;
  place: string;
  locale: Locale;
  /** Extra actions under the results (the Why? drawer). */
  children?: ReactNode;
}) {
  const o = { locale };
  const rows: Array<{ label: string; value: string; testId: string; seconds?: number }> = [
    { label: m.gravity_result_place({}, o), value: place, testId: "result-place" },
    { label: m.gravity_result_you({}, o), value: formatSpan(result.youS, locale), testId: "result-you", seconds: result.youS },
    { label: m.gravity_result_far({}, o), value: formatSpan(result.farS, locale), testId: "result-far", seconds: result.farS },
    {
      label: m.gravity_result_difference({}, o),
      value: formatSpan(result.differenceS, locale),
      testId: "result-difference",
      seconds: result.differenceS,
    },
    { label: m.gravity_result_rate({}, o), value: formatRate(result.rate, result.deficit, locale), testId: "result-rate" },
  ];
  return (
    <section
      aria-labelledby="gravity-results-heading"
      className="space-y-4 rounded-lg border border-slate-300 p-4"
      data-testid="gravity-results"
    >
      <h2 id="gravity-results-heading" className="text-lg font-semibold">
        {m.results_heading({}, o)}
      </h2>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
        {rows.map((r) => (
          <div key={r.testId} className="contents">
            <dt className="font-medium">{r.label}</dt>
            <dd className="tabular-nums" data-testid={r.testId} data-seconds={r.seconds}>
              {r.value}
            </dd>
          </div>
        ))}
      </dl>
      <p className="font-semibold" data-testid="slowdown">
        {slowdownText(result.slowdown, result.deficit, locale)}
      </p>
      {result.combined && <CombinedBreakdown combined={result.combined} locale={locale} />}
      {children}
    </section>
  );
}
