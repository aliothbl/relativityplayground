import { useEffect, useMemo, useState } from "react";
import { formatPercent } from "../../lib/format";
import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import { computeTrip } from "../../scenarios/space-trip/compute";
import { destinationLabel } from "../../scenarios/space-trip/labels";
import { DEFAULT_STATE, type ScenarioState, decodeState, encodeState } from "../../scenarios/space-trip/state";
import DestinationPicker from "./DestinationPicker";
import SeeIt from "../effects/SeeIt";
import ExplainDrawer from "./ExplainDrawer";
import FunFacts from "./FunFacts";
import LaunchView from "./LaunchView";
import ResultsCard from "./ResultsCard";
import SpeedSlider from "./SpeedSlider";
import Tour from "./Tour";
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
  const speed = m.speed_value({ percent: formatPercent(1 - state.gap, locale) }, o);

  return (
    <section data-testid="space-trip" data-loaded={loaded} className="mt-6 space-y-6">
      <Tour onScenario={(s) => setState((prev) => ({ ...prev, ...s }))} locale={locale} />
      <DestinationPicker value={state.destination} onChange={(destination) => update({ destination })} locale={locale} />
      <SpeedSlider gap={state.gap} onChange={(gap) => update({ gap })} locale={locale} />
      <TripModeToggle
        roundTrip={state.roundTrip}
        ages={state.ages}
        onRoundTrip={(roundTrip) => update({ roundTrip })}
        onAges={(ages) => update({ ages })}
        locale={locale}
      />
      <LaunchView result={result} roundTrip={state.roundTrip} destination={destination} locale={locale} />
      <ResultsCard
        result={result}
        destination={destination}
        speed={speed}
        locale={locale}
      >
        <ExplainDrawer result={result} gap={state.gap} roundTrip={state.roundTrip} speed={speed} locale={locale} />
      </ResultsCard>
      <SeeIt
        see={state.see}
        onSee={(see) => update({ see })}
        look={state.look}
        onLook={(look) => update({ look })}
        gap={state.gap}
        distanceM={result.distanceM}
        gamma={result.gamma}
        roundTrip={state.roundTrip}
        destination={destination}
        speed={speed}
        locale={locale}
      />
      <FunFacts locale={locale} />
    </section>
  );
}
