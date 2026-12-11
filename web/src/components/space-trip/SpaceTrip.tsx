import { useEffect, useMemo, useState } from "react";
import { formatNumber, formatPercent } from "../../lib/format";
import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import { computeTrip } from "../../scenarios/space-trip/compute";
import { formatDuration } from "../../scenarios/space-trip/duration";
import { destinationLabel } from "../../scenarios/space-trip/labels";
import { DEFAULT_STATE, type ScenarioState, decodeState, encodeState } from "../../scenarios/space-trip/state";
import DestinationPicker from "./DestinationPicker";
import SpeedSlider from "./SpeedSlider";
import TripModeToggle from "./TripModeToggle";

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
  const update = (patch: Partial<ScenarioState>) => setState((s) => ({ ...s, ...patch }));

  return (
    <section data-testid="space-trip" data-loaded={loaded} className="mt-6 space-y-6">
      <DestinationPicker value={state.destination} onChange={(destination) => update({ destination })} locale={locale} />
      <SpeedSlider gap={state.gap} onChange={(gap) => update({ gap })} locale={locale} />
      <TripModeToggle
        roundTrip={state.roundTrip}
        ages={state.ages}
        onRoundTrip={(roundTrip) => update({ roundTrip })}
        onAges={(ages) => update({ ages })}
        locale={locale}
      />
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
        <dt className="font-medium">{m.result_gamma({}, o)}</dt>
        <dd data-testid="result-gamma">{formatNumber(result.gamma, locale, { maximumSignificantDigits: 7 })}</dd>
      </dl>
    </section>
  );
}
