import { useEffect, useMemo, useState } from "react";
import { formatNumber } from "../../lib/format";
import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import { computeGravity } from "../../scenarios/gravity/compute";
import { bhDistanceText, formatSpan, placeName } from "../../scenarios/gravity/labels";
import { ORBIT_IDS } from "../../scenarios/gravity/presets";
import { BH_DISTANCE, BH_STOPS, DURATION, DURATION_STOPS } from "../../scenarios/gravity/scale";
import { DEFAULT_STATE, decodeState, encodeState, type GravityState } from "../../scenarios/gravity/state";
import BlackHoleView from "./BlackHoleView";
import GpsStory from "./GpsStory";
import GravityExplain from "./GravityExplain";
import GravityFacts from "./GravityFacts";
import GravityLaunch from "./GravityLaunch";
import GravityResults from "./GravityResults";
import LogSlider from "./LogSlider";
import PlacePicker from "./PlacePicker";

const DURATION_STOP_TEXT = {
  hour: m.duration_stop_hour,
  day: m.duration_stop_day,
  year: m.duration_stop_year,
  decade: m.duration_stop_decade,
} as const;

/** Gravity Clocks island: owns GravityState and mirrors it into the URL with replaceState (P-4). */
export default function GravityClocks({ locale }: { locale: Locale }) {
  const o = { locale };
  // SSR renders the default; the URL is read after hydration so server and client markup match.
  const [state, setState] = useState<GravityState>(DEFAULT_STATE);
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

  const result = useMemo(() => computeGravity(state), [state]);
  const update = (patch: Partial<GravityState>) => setState((s) => ({ ...s, ...patch }));
  const place = placeName(state.place, locale);
  const isHole = state.place === "black-hole";
  const isOrbit = ORBIT_IDS.includes(state.place);
  const atEdge = isHole && state.bhDistance <= BH_DISTANCE.min;

  return (
    <section data-testid="gravity" data-loaded={loaded} className="mt-6 space-y-6">
      <PlacePicker
        value={state.place}
        // Leaving the GPS orbit closes the GPS story, so the URL never reopens it on another place.
        onChange={(next) => setState((s) => ({ ...s, place: next, gps: next === "gps" ? s.gps : { ...s.gps, open: false } }))}
        locale={locale}
      />
      {isHole && (
        <div className="space-y-2">
          <LogSlider
            legend={m.gravity_bh_distance_heading({}, o)}
            label={m.gravity_bh_distance_label({}, o)}
            readout={bhDistanceText(state.bhDistance, locale)}
            value={state.bhDistance}
            range={BH_DISTANCE}
            stops={BH_STOPS.map((v) => ({
              key: String(v),
              value: v,
              label: `${formatNumber(v, locale, { maximumSignificantDigits: 3 })}×`,
            }))}
            stopsLabel={m.gravity_bh_stops_label({}, o)}
            onChange={(bhDistance) => update({ bhDistance })}
            testId="bh-distance"
          />
          <BlackHoleView bhDistance={state.bhDistance} onChange={(bhDistance) => update({ bhDistance })} locale={locale} />
          {atEdge && (
            <p className="rounded border border-amber-400 p-3 text-sm" role="note" data-testid="bh-horizon-note">
              {m.gravity_bh_horizon_note({}, o)}
            </p>
          )}
        </div>
      )}
      <LogSlider
        legend={m.gravity_duration_heading({}, o)}
        label={m.gravity_duration_label({}, o)}
        readout={formatSpan(state.duration, locale)}
        value={state.duration}
        range={DURATION}
        stops={DURATION_STOPS.map((s) => ({ key: s.id, value: s.seconds, label: DURATION_STOP_TEXT[s.id]({}, o) }))}
        stopsLabel={m.gravity_duration_stops_label({}, o)}
        onChange={(duration) => update({ duration })}
        testId="duration"
      />
      {isOrbit && (
        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={state.combined}
            onChange={(e) => update({ combined: e.target.checked })}
            className="size-5 accent-[var(--color-accent)]"
            data-testid="combined-toggle"
          />
          <span>{m.gravity_combined_toggle({}, o)}</span>
        </label>
      )}
      {state.place === "gps" && (
        <button
          type="button"
          aria-expanded={state.gps.open}
          onClick={() => update({ gps: { ...state.gps, open: !state.gps.open } })}
          className="rounded-full border border-accent px-4 py-2 font-semibold text-accent dark:text-indigo-300"
          data-testid="gps-open"
        >
          {state.gps.open ? m.gps_close({}, o) : m.gps_open({}, o)}
        </button>
      )}
      {state.place === "gps" && state.gps.open && (
        <GpsStory
          days={state.gps.days}
          correctionOff={state.gps.correctionOff}
          onDays={(days) => update({ gps: { ...state.gps, days } })}
          onCorrectionOff={(correctionOff) => update({ gps: { ...state.gps, correctionOff } })}
          locale={locale}
        />
      )}
      <GravityLaunch result={result} locale={locale} />
      <GravityResults result={result} place={place} locale={locale}>
        <GravityExplain result={result} place={place} bhDistance={state.bhDistance} locale={locale} />
      </GravityResults>
      <GravityFacts locale={locale} />
    </section>
  );
}
