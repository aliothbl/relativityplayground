import { Suspense, lazy, useEffect, useMemo, useState } from "react";
import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import { schwarzschildRadius } from "../../physics";
import { formatDistance, massText, objectLabel } from "../../scenarios/fabric/labels";
import { probeValues } from "../../scenarios/fabric/probe";
import {
  DEFAULT_STATE,
  type FabricObject,
  type FabricState,
  decodeState,
  encodeState,
  objectRadiusKm,
} from "../../scenarios/fabric/state";
import {
  bodyOf,
  colorRange,
  effectiveExaggeration,
  isCollapsed,
  maxExaggeration,
  viewExtent,
} from "../../scenarios/fabric/view";
import CompressSlider from "./CompressSlider";
import ExaggerationSlider from "./ExaggerationSlider";
import FabricCrossSection from "./FabricCrossSection";
import FabricWhy from "./FabricWhy";
import Legend from "./Legend";
import ObjectPicker from "./ObjectPicker";
import ProbePanel from "./ProbePanel";
import SceneBoundary from "./SceneBoundary";

// The 3D code is its own chunk, fetched only when this page decides to draw in 3D (P-6, AC-6).
const FabricScene = lazy(() => import("./FabricScene"));

/** 3D only with a WebGL context and without a reduced-motion preference (AC-4). */
function canUse3d(): boolean {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2") ?? c.getContext("webgl");
    // Browsers cap live WebGL contexts: release the probe one now instead of waiting for GC.
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}

/** Spacetime Fabric island: owns FabricState and mirrors it into the URL (P-4), techspec § Architecture. */
export default function SpacetimeFabric({ locale }: { locale: Locale }) {
  const o = { locale };
  // SSR renders the default; the URL is read after hydration so server and client markup match.
  const [state, setState] = useState<FabricState>(DEFAULT_STATE);
  const [loaded, setLoaded] = useState(false);
  const [renderer, setRenderer] = useState<"svg" | "3d">("svg");

  useEffect(() => {
    setState(decodeState(new URLSearchParams(window.location.search)));
    setLoaded(true);
    if (canUse3d()) setRenderer("3d");
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const url = new URL(window.location.href);
    url.search = encodeState(state).toString();
    window.history.replaceState(null, "", url);
  }, [state, loaded]);

  // Keyed on the object and its radius only: probe and exaggeration changes must not rebuild the mesh.
  const { object, radiusKm } = state;
  const body = useMemo(() => bodyOf({ ...DEFAULT_STATE, object, radiusKm }), [object, radiusKm]);
  const extent = useMemo(() => viewExtent(body), [body]);
  const range = useMemo(() => colorRange(body, extent), [body, extent]);
  const exaggeration = effectiveExaggeration(state, body, extent);
  const probe = useMemo(() => probeValues(state.probe.r, body, extent), [state.probe.r, body, extent]);
  const collapsed = isCollapsed(state);
  const blackHole = body.radius === null;
  const label = objectLabel(state.object, locale);
  const rs = schwarzschildRadius(body.mass);
  const summary = blackHole
    ? m.fabric_summary_black_hole({ mass: massText(body.mass, locale), rs: formatDistance(rs, locale) }, o)
    : m.fabric_summary(
        {
          mass: massText(body.mass, locale),
          radius: formatDistance(body.radius ?? 0, locale),
          rs: formatDistance(rs, locale),
        },
        o,
      );

  const crossSection = (
    <FabricCrossSection
      body={body}
      extent={extent}
      exaggeration={exaggeration}
      range={range}
      probe={state.probe.r}
      onProbe={(r) => setState((s) => ({ ...s, probe: { ...s.probe, r } }))}
      objectLabel={label}
      locale={locale}
    />
  );

  const selectObject = (object: FabricObject) =>
    setState((s) => ({ ...s, object, radiusKm: objectRadiusKm(object), exaggeration: null }));

  return (
    <section
      data-testid="fabric"
      data-loaded={loaded}
      data-black-hole={blackHole}
      data-renderer={renderer}
      className="mt-6 space-y-6"
    >
      <div className="space-y-3">
        {renderer === "3d" ? (
          <SceneBoundary fallback={crossSection} onError={() => setRenderer("svg")}>
            {/* The fallback holds the scene's box so the controls do not jump when 3D arrives. */}
            <Suspense
              fallback={<div className="flex aspect-square w-full items-center sm:aspect-[4/3]">{crossSection}</div>}
            >
              <FabricScene
                body={body}
                extent={extent}
                exaggeration={exaggeration}
                range={range}
                probe={state.probe}
                onProbe={(r, angle) => setState((s) => ({ ...s, probe: { r, angle } }))}
                label={m.fabric_scene_label({ object: label }, o)}
              />
            </Suspense>
          </SceneBoundary>
        ) : (
          crossSection
        )}
        <Legend min={range.min} max={range.max} blackHole={blackHole} locale={locale} />
      </div>
      <p data-testid="object-summary">{summary}</p>
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-6">
          <ObjectPicker value={state.object} onChange={selectObject} locale={locale} />
          <CompressSlider
            topKm={objectRadiusKm(state.object)}
            radiusKm={state.radiusKm}
            mass={body.mass}
            collapsed={collapsed}
            onChange={(radiusKm) => setState((s) => ({ ...s, radiusKm }))}
            locale={locale}
          />
          <ExaggerationSlider
            value={exaggeration}
            max={maxExaggeration(body, extent)}
            onChange={(x) => setState((s) => ({ ...s, exaggeration: x }))}
            locale={locale}
          />
        </div>
        <div className="space-y-4">
          <ProbePanel
            fraction={state.probe.r}
            values={probe}
            onFraction={(r) => setState((s) => ({ ...s, probe: { ...s.probe, r } }))}
            locale={locale}
          />
          <FabricWhy locale={locale} />
        </div>
      </div>
    </section>
  );
}
