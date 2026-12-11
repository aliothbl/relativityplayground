import { useEffect, useMemo, useState } from "react";
import { formatPercent } from "../../lib/format";
import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import { computeTrip } from "../../scenarios/space-trip/compute";
import { formatDuration } from "../../scenarios/space-trip/duration";
import { destinationLabel } from "../../scenarios/space-trip/labels";
import { DEFAULT_STATE, type ScenarioState, decodeState, encodeState } from "../../scenarios/space-trip/state";

/** Space Trip island: owns ScenarioState and mirrors it into the URL (P-4, techspec § Key Decisions). */
export default function SpaceTrip({ locale }: { locale: Locale }) {
  const o = { locale };
  // SSR renders the default; the URL is read after hydration so server and client markup match.
  const [state, setState] = useState<ScenarioState>(DEFAULT_STATE);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setState(decodeState(new URLSearchParams(window.location.search)));
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const url = new URL(window.location.href);
    url.search = encodeState(state).toString();
    window.history.replaceState(null, "", url);
  }, [state, loaded]);

  const result = useMemo(() => computeTrip(state), [state]);
  const destination = destinationLabel(state.destination, locale);

  return (
    <section data-testid="space-trip" data-loaded={loaded} className="mt-6 space-y-4">
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1" data-testid="summary">
        <dt className="font-medium">{m.summary_destination({}, o)}</dt>
        <dd data-testid="summary-destination">{destination}</dd>
        <dt className="font-medium">{m.summary_speed({}, o)}</dt>
        <dd data-testid="summary-speed">
          {m.speed_value({ percent: formatPercent(1 - state.gap, locale) }, o)}
        </dd>
        <dt className="font-medium">{m.result_earth({}, o)}</dt>
        <dd data-testid="result-earth">{formatDuration(result.earthS, locale)}</dd>
        <dt className="font-medium">{m.result_traveler({}, o)}</dt>
        <dd data-testid="result-traveler">{formatDuration(result.travelerS, locale)}</dd>
      </dl>
    </section>
  );
}
