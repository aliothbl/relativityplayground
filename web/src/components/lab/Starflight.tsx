import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { exploreUnlocked, type FlowState } from "../../lab/engine/flow";
import { blend } from "../../lab/engine/frames";
import { useLabUrl } from "../../lab/engine/useLabUrl";
import {
  prefersReducedMotion,
  useSimClock,
} from "../../lab/engine/useSimClock";
import {
  type Catalogue,
  DURATION,
  type Effect,
  EFFECTS,
  figure,
  FRAMES,
  fromGap,
  isOn,
  LOOK_STOPS,
  MAX_SPEED,
  nextCount,
  type Params,
  PREDICTION,
  readCatalogue,
  readings,
  ring,
  scene,
  type Side,
  SPECS,
  SPEED_STOPS,
  toGap,
  type View,
  YEARS_PER_SECOND,
} from "../../lab/starflight/scene";
import { formatNumber } from "../../lib/format";
import type { Locale } from "../../lib/locales";
import { canUse3d } from "../../lib/webgl";
import { m } from "../../paraglide/messages.js";
import { aberrationAngle, beaming, dopplerFactor } from "../../physics";
import { shift } from "../../scenarios/effects/doppler";
import { lightName, nmText } from "../effects/dopplerText";
import SceneBoundary from "../fabric/SceneBoundary";
import FrameSwitch from "./FrameSwitch";
import LabControls from "./LabControls";
import LabWhy from "./LabWhy";
import PredictReveal from "./PredictReveal";
import { speedText, tex } from "./speedText";
import Starflight2d from "./Starflight2d";

// three.js is its own chunk, fetched only when this page draws with WebGL (P-6).
const StarflightGl = lazy(() => import("./StarflightGl"));

const SWITCH_MS = 1200;
/** Frames timed before deciding whether the device keeps up. */
const SAMPLE = 30;
const UNKNOWN = "–";
const pill =
  "min-h-11 rounded-full border border-slate-300 px-3 text-sm data-[on=true]:border-accent data-[on=true]:bg-accent data-[on=true]:text-white disabled:opacity-50 dark:border-slate-600";

const EFFECT_LABEL = {
  ab: m.lab_sf_effect_ab,
  dp: m.lab_sf_effect_dp,
  bm: m.lab_sf_effect_bm,
} as const;
const OPTION_LABEL = {
  same: m.lab_sf_option_same,
  ahead: m.lab_sf_option_ahead,
  behind: m.lab_sf_option_behind,
} as const;

function lookText(degrees: number, locale: Locale): string {
  const o = { locale };
  if (degrees === 0) return m.lab_sf_look_ahead({}, o);
  if (degrees === 180) return m.lab_sf_look_behind({}, o);
  return m.lab_sf_look_side({ angle: formatNumber(degrees, locale) }, o);
}

/** The star catalogue, its own chunk so that the page text never waits for it. */
function useCatalogue(): Catalogue | null {
  const [cat, setCat] = useState<Catalogue | null>(null);
  useEffect(() => {
    let live = true;
    import("../../lab/starflight/stars.json").then(
      (file) => live && setCat(readCatalogue(file.default)),
      () => undefined, // offline before the first full visit: the page stays usable without stars
    );
    return () => {
      live = false;
    };
  }, []);
  return cat;
}

/** Stars to draw: all of them, fewer while the animation cannot hold its frame rate. */
function useStarCount(total: number, playing: boolean): number {
  const [count, setCount] = useState(Infinity);
  useEffect(() => {
    if (!playing || total === 0) return;
    let id = 0;
    let last = 0;
    let times: number[] = [];
    const tick = (now: number) => {
      if (last) times.push(now - last);
      last = now;
      if (times.length === SAMPLE) {
        const typical = times.sort((a, b) => a - b)[SAMPLE / 2]!;
        setCount((n) => nextCount(Math.min(n, total), typical));
        times = [];
      }
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [playing, total]);
  return Math.min(count, total);
}

/** Orion and the 30° circles over the stars, on a −100 to 100 square. */
function Overlay({
  cat,
  view,
  orion,
  locale,
}: {
  cat: Catalogue;
  view: View;
  orion: boolean;
  locale: Locale;
}) {
  const o = { locale };
  const pt = (x: number, y: number) =>
    `${(x * 100).toFixed(2)},${(-y * 100).toFixed(2)}`;
  const path = (v: View) =>
    figure(cat, v)
      .map(([x1, y1, x2, y2]) => `M${pt(x1, y1)}L${pt(x2, y2)}`)
      .join("");
  const bends = view.gap < 1 && view.ab;
  const atRest = bends ? path({ ...view, gap: 1 }) : "";
  return (
    <svg
      viewBox="-100 -100 200 200"
      className="absolute inset-0 h-full w-full"
      aria-hidden="true"
      fill="none"
    >
      {([1, -1] as const).map((way) => {
        const circle = ring(way, view.look);
        if (!circle) return null;
        const top = circle.reduce((a, b) => (b[1] > a[1] ? b : a));
        return (
          <g key={way} data-testid={way === 1 ? "sf-ring-ahead" : "sf-ring-behind"}>
            <polygon
              points={circle.map(([x, y]) => pt(x, y)).join(" ")}
              className="stroke-slate-400"
              strokeWidth={0.6}
              strokeDasharray="2 2"
            />
            <text
              x={top[0] * 100}
              y={-top[1] * 100 - 3}
              textAnchor="middle"
              fontSize={8}
              // A dark edge keeps the label and the lines readable over a crowded sky.
              className="fill-slate-100 stroke-black"
              strokeWidth={2.5}
              paintOrder="stroke"
            >
              {way === 1 ? m.doppler_ahead({}, o) : m.doppler_behind({}, o)}
            </text>
          </g>
        );
      })}
      {orion && bends && (
        <>
          <path d={atRest} className="stroke-black/70" strokeWidth={2.4} />
          <path
            d={atRest}
            className="stroke-sky-300"
            strokeWidth={1}
            strokeDasharray="2.5 2"
            data-testid="sf-orion-rest"
          />
        </>
      )}
      {orion && (
        <path
          d={path(view)}
          className="stroke-amber-300"
          strokeWidth={0.9}
          data-testid="sf-orion"
        />
      )}
    </svg>
  );
}

/** Lab module 6 (SPEC lab-starflight): a flight toward Orion through the real naked-eye stars. */
export default function Starflight({ locale }: { locale: Locale }) {
  const o = { locale };
  const cat = useCatalogue();
  const [renderer, setRenderer] = useState<"2d" | "webgl">("2d");
  useEffect(() => {
    if (canUse3d()) setRenderer("webgl");
  }, []);
  const to2d = useCallback(() => setRenderer("2d"), []);
  const [k, setK] = useState(1);
  const c = useSimClock(DURATION);
  const url = useLabUrl<Params>(SPECS, FRAMES, c);
  const { flow, setFlow, params, setParams, frame, setFrame, from, setFrom } =
    url;
  const unlocked = exploreUnlocked(flow);
  const revealed = flow.step === "reveal" || unlocked;
  // Until the visitor explores, the scene is the question's; until the reveal, the sky is at rest.
  const { gp, ab, dp, bm, lk, kn } = params;
  const p = useMemo<Params>(
    () =>
      unlocked
        ? { gp, ab, dp, bm, lk, kn }
        : { gp: PREDICTION.gap, ab: 1, dp: 1, bm: 1, lk: 0, kn: 1 },
    [unlocked, gp, ab, dp, bm, lk, kn],
  );
  const shownFrame = revealed ? frame : 0;
  const mix = revealed ? blend(from, frame, k) : 0;
  const view = useMemo(() => scene(c.clock.t, p, mix), [c.clock.t, p, mix]);
  const read = useMemo(() => (cat ? readings(cat, view) : null), [cat, view]);
  const count = useStarCount(cat?.count ?? 0, c.clock.playing);

  function switchTo(next: number) {
    if (next === frame) return;
    setFrom(frame);
    setFrame(next);
    if (prefersReducedMotion()) return setK(1);
    const start = performance.now();
    const animate = (now: number) => {
      const q = Math.min(Math.max((now - start) / SWITCH_MS, 0), 1);
      setK(q);
      if (q < 1) requestAnimationFrame(animate);
    };
    setK(0);
    requestAnimationFrame(animate);
  }

  function onFlow(next: FlowState) {
    setFlow(next);
    if (next.step === "reveal" && flow.step !== "reveal") {
      switchTo(1);
      c.restart();
      c.play();
    }
  }

  const set = (change: Partial<Params>) => setParams({ ...params, ...change });
  const n = (x: number, digits = 3) =>
    formatNumber(x, locale, { maximumSignificantDigits: digits });
  const whole = (x: number) => formatNumber(x, locale);
  const speed = speedText(1 - p.gp, locale);
  const look = lookText(p.lk, locale);
  const described = {
    ahead: read ? whole(read.ahead.stars) : UNKNOWN,
    behind: read ? whole(read.behind.stars) : UNKNOWN,
    total: read ? whole(read.total) : UNKNOWN,
    look,
  };
  const description =
    read === null
      ? m.lab_sf_loading({}, o)
      : shownFrame === 0
        ? m.lab_sf_describe_rest(described, o)
        : m.lab_sf_describe_ship({ ...described, speed }, o);

  const rows: { id: string; label: string; cell: (s: Side) => string }[] = [
    {
      id: "stars",
      label: m.lab_sf_row_stars({}, o),
      cell: (s) => whole(s.stars),
    },
    {
      id: "doppler",
      label: m.lab_sf_row_doppler({}, o),
      cell: (s) => n(s.doppler),
    },
    {
      id: "peak",
      label: m.lab_sf_row_peak({}, o),
      cell: (s) =>
        m.lab_sf_peak(
          {
            nm: nmText(s.peak, locale),
            name: lightName(shift(s.peak), locale),
          },
          o,
        ),
    },
    {
      id: "brightness",
      label: m.lab_sf_row_brightness({}, o),
      cell: (s) => m.lab_sf_times({ value: n(s.brightness) }, o),
    },
  ];

  const beta = 1 - p.gp;
  const ahead = dopplerFactor(0, { gap: p.gp });
  const side = (aberrationAngle(Math.PI / 2, { gap: p.gp }) * 180) / Math.PI;
  const sky = cat && (
    <Starflight2d cat={cat} view={view} count={count} />
  );

  return (
    <div
      data-testid="starflight"
      data-loaded={url.ready && cat !== null}
      data-frame={shownFrame}
      data-step={flow.step}
      data-renderer={renderer}
      data-drawn={count}
    >
      <PredictReveal
        flow={flow}
        onFlow={onFlow}
        question={m.lab_sf_question(
          { speed: speedText(1 - PREDICTION.gap, locale) },
          o,
        )}
        options={PREDICTION.options.map((id) => OPTION_LABEL[id]({}, o))}
        correct={PREDICTION.correct}
        mistake={m.lab_sf_mistake({}, o)}
        locale={locale}
      />

      <figure className="mt-4">
        <div
          role="img"
          aria-label={description}
          className="relative mx-auto aspect-square w-full max-w-lg overflow-hidden rounded-lg bg-black"
          data-testid="lab-scene"
        >
          {cat && renderer === "webgl" ? (
            <SceneBoundary fallback={sky} onError={to2d}>
              <Suspense fallback={sky}>
                <StarflightGl
                  cat={cat}
                  view={view}
                  count={count}
                  onLost={to2d}
                />
              </Suspense>
            </SceneBoundary>
          ) : (
            sky
          )}
          {cat && (
            <Overlay
              cat={cat}
              view={view}
              orion={isOn(p.kn)}
              locale={locale}
            />
          )}
        </div>
        <figcaption
          className="mt-2 text-sm"
          // The counts change as the ship flies: announce them once it stops.
          aria-live={c.clock.playing ? "off" : "polite"}
          data-testid="lab-description"
        >
          {description}
        </figcaption>
      </figure>

      <FrameSwitch
        label={m.lab_frame_label({}, o)}
        frames={[m.lab_sf_frame_rest({}, o), m.lab_sf_frame_ship({}, o)]}
        value={shownFrame}
        onChange={switchTo}
        disabled={!unlocked}
      />
      <LabControls c={c} locale={locale} />
      <p
        className="mt-2 text-sm"
        data-testid="sf-flown"
        data-ly={view.flown.toFixed(2)}
      >
        {m.lab_sf_flown(
          {
            distance: formatNumber(view.flown, locale, {
              maximumFractionDigits: 0,
            }),
            years: formatNumber(c.clock.t * YEARS_PER_SECOND, locale, {
              maximumFractionDigits: 0,
            }),
          },
          o,
        )}
      </p>

      <fieldset className="mt-4" disabled={!unlocked}>
        <legend className="font-medium">
          {m.lab_sf_speed({}, o)}: <span data-testid="sf-speed-value">{speed}</span>
        </legend>
        <input
          type="range"
          min={0}
          max={MAX_SPEED}
          value={fromGap(p.gp)}
          onChange={(e) => set({ gp: toGap(Number(e.target.value)) })}
          aria-label={m.lab_sf_speed({}, o)}
          aria-valuetext={speed}
          className="mt-2 w-full accent-indigo-600"
          data-testid="sf-speed"
        />
        <div className="mt-2 flex flex-wrap gap-2">
          {SPEED_STOPS.map((s) => (
            <button
              key={s}
              type="button"
              className={pill}
              data-on={fromGap(p.gp) === s}
              onClick={() => set({ gp: toGap(s) })}
              data-testid={`sf-speed-stop-${s}`}
            >
              {speedText(1 - toGap(s), locale)}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-4" disabled={!unlocked}>
        <legend className="font-medium">{m.lab_sf_effects({}, o)}</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {EFFECTS.map((id: Effect) => (
            <button
              key={id}
              type="button"
              className={pill}
              aria-pressed={isOn(p[id])}
              data-on={isOn(p[id])}
              onClick={() => set({ [id]: isOn(p[id]) ? 0 : 1 })}
              data-testid={`sf-effect-${id}`}
            >
              {EFFECT_LABEL[id]({}, o)}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-4" disabled={!unlocked}>
        <legend className="font-medium">
          {m.lab_sf_look({}, o)}: <span data-testid="sf-look-value">{look}</span>
        </legend>
        <input
          type="range"
          min={0}
          max={180}
          value={Math.round(p.lk)}
          onChange={(e) => set({ lk: Number(e.target.value) })}
          aria-label={m.lab_sf_look({}, o)}
          aria-valuetext={look}
          className="mt-2 w-full accent-indigo-600"
          data-testid="sf-look"
        />
        <div className="mt-2 flex flex-wrap gap-2">
          {LOOK_STOPS.map((d) => (
            <button
              key={d}
              type="button"
              className={pill}
              data-on={p.lk === d}
              onClick={() => set({ lk: d })}
              data-testid={`sf-look-stop-${d}`}
            >
              {lookText(d, locale)}
            </button>
          ))}
        </div>
      </fieldset>

      <label className="mt-4 flex min-h-11 items-center gap-2">
        <input
          type="checkbox"
          checked={isOn(p.kn)}
          disabled={!unlocked}
          onChange={(e) => set({ kn: e.target.checked ? 1 : 0 })}
          data-testid="sf-known"
        />
        {m.lab_sf_orion({}, o)}
      </label>
      {isOn(p.kn) && <p className="text-sm">{m.lab_sf_orion_note({}, o)}</p>}

      <table className="mt-4 w-full text-sm" data-testid="sf-readings">
        <caption className="text-left font-semibold">
          {m.lab_sf_readings({}, o)}
        </caption>
        <thead>
          <tr>
            <td />
            <th scope="col" className="text-left">
              {m.doppler_ahead({}, o)}
            </th>
            <th scope="col" className="text-left">
              {m.doppler_behind({}, o)}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="align-top">
              <th scope="row" className="py-1 pr-2 text-left font-medium">
                {row.label}
              </th>
              <td className="py-1 pr-2" data-testid={`sf-${row.id}-ahead`}>
                {read ? row.cell(read.ahead) : UNKNOWN}
              </td>
              <td className="py-1" data-testid={`sf-${row.id}-behind`}>
                {read ? row.cell(read.behind) : UNKNOWN}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-6">
        <LabWhy
          simple={<p>{m.lab_sf_why_simple({}, o)}</p>}
          curious={
            <>
              <h3 className="font-semibold">
                {m.lab_sf_why_crew_heading({}, o)}
              </h3>
              <p>{m.lab_sf_why_crew({}, o)}</p>
              <h3 className="font-semibold">
                {m.lab_sf_why_stars_heading({}, o)}
              </h3>
              <p>{m.lab_sf_why_stars({ total: described.total }, o)}</p>
            </>
          }
          mathIntro={m.lab_sf_math_intro(
            { beta: formatNumber(beta, locale, { maximumFractionDigits: 3 }) },
            o,
          )}
          steps={[
            {
              id: "aberration",
              label: m.lab_sf_math_aberration({}, o),
              tex: `\\begin{aligned}\\tan\\tfrac{\\theta'}{2} &= \\sqrt{\\tfrac{1-\\beta}{1+\\beta}}\\,\\tan\\tfrac{\\theta}{2} \\\\ \\theta' &= ${tex(side, locale)}^\\circ\\end{aligned}`,
            },
            {
              id: "doppler",
              label: m.lab_sf_math_doppler({}, o),
              tex: `D = \\sqrt{\\tfrac{1+\\beta}{1-\\beta}} = ${tex(ahead, locale)}`,
            },
            {
              id: "star",
              label: m.lab_sf_math_star({}, o),
              tex: `D \\cdot D = D^2 = ${tex(ahead ** 2, locale)}`,
            },
            {
              id: "sky",
              label: m.lab_sf_math_sky({}, o),
              tex: `D^2 \\cdot D^2 = D^4 = ${tex(beaming(0, { gap: p.gp }), locale)}`,
            },
          ]}
          locale={locale}
        />
      </div>
    </div>
  );
}
