import { DONATE_LINK } from "../../lib/donate";
import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import type { TripResult } from "../../scenarios/space-trip/compute";
import { comparisonText } from "../../scenarios/space-trip/labels";
import { formatDuration } from "../../scenarios/space-trip/duration";
import type { ReactNode } from "react";
import { formatGamma } from "../../scenarios/space-trip/explain";
import TwinAges from "./TwinAges";

/** Earth time, traveler time, difference, γ and the relatable comparison; twin ages on round trips. */
export default function ResultsCard({
  result,
  destination,
  speed,
  locale,
  children,
}: {
  result: TripResult;
  destination: string;
  speed: string;
  locale: Locale;
  /** Extra actions under the results (the Why? drawer). */
  children?: ReactNode;
}) {
  const o = { locale };
  const rows: Array<{ label: string; value: string; testId: string; seconds?: number }> = [
    { label: m.summary_destination({}, o), value: destination, testId: "summary-destination" },
    { label: m.summary_speed({}, o), value: speed, testId: "summary-speed" },
    { label: m.result_earth({}, o), value: formatDuration(result.earthS, locale), testId: "result-earth", seconds: result.earthS },
    {
      label: m.result_traveler({}, o),
      value: formatDuration(result.travelerS, locale),
      testId: "result-traveler",
      seconds: result.travelerS,
    },
    {
      label: m.result_difference({}, o),
      value: formatDuration(result.differenceS, locale),
      testId: "result-difference",
      seconds: result.differenceS,
    },
    {
      label: m.result_gamma({}, o),
      value: formatGamma(result.gamma, locale),
      testId: "result-gamma",
    },
  ];
  return (
    <section
      aria-labelledby="results-heading"
      className="space-y-4 rounded-lg border border-slate-300 p-4"
      data-testid="results"
    >
      <h2 id="results-heading" className="text-lg font-semibold">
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
      <p className="font-semibold" data-testid="comparison">
        {comparisonText(result.comparison, locale)}
      </p>
      {result.ages && <TwinAges ages={result.ages} locale={locale} />}
      {children}
      <p className="text-sm">
        <a {...DONATE_LINK} className="text-accent underline dark:text-indigo-300" data-testid="results-donate">
          {m.donate_results({}, o)}
          <span className="sr-only"> {m.donate_new_tab({}, o)}</span>
        </a>
      </p>
    </section>
  );
}
