import { useMemo, useState } from "react";
import { exploreUnlocked, type FlowState } from "../../lab/engine/flow";
import { blend } from "../../lab/engine/frames";
import { useLabUrl } from "../../lab/engine/useLabUrl";
import {
  prefersReducedMotion,
  useSimClock,
} from "../../lab/engine/useSimClock";
import {
  DISTANCE_STOPS,
  DURATION,
  type Event,
  frameBeta,
  FRAMES,
  MOMENTS,
  type Params,
  PLOT,
  PREDICTION,
  projection,
  readings,
  type Scene,
  scene,
  signalsReceived,
  SPECS,
  SPEED_STOPS,
  TRACK_Y,
  trip,
  VIEW,
} from "../../lab/twins-live/scene";
import { formatNumber } from "../../lib/format";
import type { Locale } from "../../lib/locales";
import { yearsToSeconds } from "../../physics";
import { m } from "../../paraglide/messages.js";
import { formatDuration } from "../../scenarios/space-trip/duration";
import FrameSwitch from "./FrameSwitch";
import LabControls from "./LabControls";
import LabWhy from "./LabWhy";
import PredictReveal from "./PredictReveal";
import { speedText, tex } from "./speedText";

const SWITCH_MS = 600;
const DISTANCE: keyof Params = "d";
const SPEED: keyof Params = "sv";
/** Rows of the "so far" table (their cells' test ids). */
const ROWS = { birthdays: "birthdays", signals: "signals" } as const;
const CLIP = "tw-plot";
const CLIP_URL = `url(#${CLIP})`;
const stopBtn =
  "min-h-11 rounded-full border border-slate-300 px-3 text-sm data-[on=true]:border-accent data-[on=true]:bg-accent data-[on=true]:text-white disabled:opacity-50 dark:border-slate-600";
const EARTH_LINE = "stroke-sky-500";
const SHIP_LINE = "stroke-accent dark:stroke-indigo-300";
const LIGHT_LINE = "stroke-amber-500";
const NOW_LINE = "stroke-rose-600 dark:stroke-rose-400";

type Px = (e: Event) => [number, number];
const px = (n: number) => n.toFixed(1);
const points = (to: Px, es: readonly Event[]) =>
  es.map((e) => to(e).map(px).join()).join(" ");
/** Many segments (or, with a round cap, dots) as one path: few SVG nodes to repaint per frame. */
const segments = (to: Px, list: readonly (readonly [Event, Event])[]) =>
  list
    .map(([a, b]) => `M${to(a).map(px).join()}L${to(b).map(px).join()}`)
    .join("");
const dots = (to: Px, es: readonly Event[]) =>
  es.map((e) => `M${to(e).map(px).join()}h0`).join("");

/** Lab module 4 (SPEC lab-twins-live): the trip above, its spacetime diagram drawn live below. */
export default function TwinsLive({ locale }: { locale: Locale }) {
  const o = { locale };
  const [k, setK] = useState(1);
  const c = useSimClock(DURATION);
  const {
    flow,
    setFlow,
    params,
    setParams,
    frame,
    setFrame,
    from,
    setFrom,
    ready,
  } = useLabUrl<Params>(SPECS, FRAMES, c);
  const unlocked = exploreUnlocked(flow);
  const revealed = flow.step === "reveal" || unlocked;
  // Until the reveal the trip is the question's: 4 light-years at 80% of c.
  const p: Params = unlocked ? params : PREDICTION.trip;

  function switchTo(next: number) {
    if (next === frame) return;
    setFrom(frame);
    setFrame(next);
    if (prefersReducedMotion()) return setK(1);
    const start = performance.now();
    const animate = (now: number) => {
      const q = Math.min((now - start) / SWITCH_MS, 1);
      setK(q);
      if (q < 1) requestAnimationFrame(animate);
    };
    setK(0);
    requestAnimationFrame(animate);
  }

  function onFlow(next: FlowState) {
    setFlow(next);
    if (next.step === "reveal" && flow.step !== "reveal") {
      c.restart();
      c.play();
    }
  }

  // The switch changes the observer's speed smoothly: every in-between picture is a real frame.
  const b = blend(frameBeta(p, from), frameBeta(p, frame), k);
  const to = useMemo(() => projection(p, b), [p.d, p.sv, b]);
  const fixed = useMemo(
    () => ({ r: readings(p), g: trip(p), got: signalsReceived(p) }),
    [p.d, p.sv],
  );
  const { r, g, got } = fixed;
  const s = scene(p, c.clock.t, b);

  const light = (d: number) =>
    m.distance_ly({ value: formatNumber(d, locale) }, o);
  const years = (y: number) => formatDuration(yearsToSeconds(y), locale);
  const year = (y: number) =>
    formatNumber(y, locale, {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    });
  const sig = (x: number) =>
    formatNumber(x, locale, { maximumSignificantDigits: 3 });
  const description = useMemo(() => {
    const speed = speedText(p.sv, locale);
    if (!revealed)
      return m.lab_tw_description_question({ distance: light(p.d), speed }, o);
    const ages = { earth: years(r.earth), traveler: years(r.traveler) };
    if (frame === 0)
      return m.lab_tw_description_earth(
        { distance: light(p.d), speed, ...ages },
        o,
      );
    return (frame === 1 ? m.lab_tw_description_out : m.lab_tw_description_back)(
      { speed, chase: speedText(r.chase, locale), ...ages },
      o,
    );
  }, [p.d, p.sv, frame, revealed, locale]);

  const pct = (x: number) => formatNumber(x, locale, { style: "percent" });
  const stops = (
    key: keyof Params,
    list: readonly { id: string; value: number; label: string }[],
  ) => (
    <div className="mt-2 flex flex-wrap gap-2">
      {list.map((x) => (
        <button
          key={x.id}
          type="button"
          className={stopBtn}
          data-on={params[key] === x.value}
          onClick={() => setParams({ ...params, [key]: x.value })}
          data-testid={`tw-${key}-stop-${x.id}`}
        >
          {x.label}
        </button>
      ))}
    </div>
  );
  const momentLabels = {
    before: m.lab_tw_moment_before({}, o),
    after: m.lab_tw_moment_after({}, o),
    reunion: m.lab_tw_moment_reunion({}, o),
  };
  const row = (id: string, label: string, earth: number, traveler: number) => (
    <tr>
      <th scope="row" className="text-left font-normal">
        {label}
      </th>
      <td data-testid={`tw-${id}-earth`}>{formatNumber(earth, locale)}</td>
      <td data-testid={`tw-${id}-traveler`}>
        {formatNumber(traveler, locale)}
      </td>
    </tr>
  );
  const legend = [
    ["bg-sky-500", m.lab_tw_legend_earth({}, o)],
    ["bg-accent dark:bg-indigo-300", m.lab_tw_legend_traveler({}, o)],
    ["bg-amber-500", m.lab_tw_legend_signals({}, o)],
    ["bg-rose-600 dark:bg-rose-400", m.lab_tw_legend_now({}, o)],
  ] as const;
  const received = (list: Scene["fromEarth"]) =>
    list.filter((x) => x.received).length;
  const half = r.earth / 2;

  return (
    <div
      data-testid="twins-live"
      data-loaded={ready}
      data-frame={frame}
      data-step={flow.step}
    >
      <PredictReveal
        flow={flow}
        onFlow={onFlow}
        question={m.lab_tw_question({}, o)}
        options={[
          m.lab_tw_option_earth({}, o),
          m.lab_tw_option_traveler({}, o),
          m.lab_tw_option_same({}, o),
        ]}
        correct={PREDICTION.correct}
        mistake={m.lab_tw_mistake({}, o)}
        locale={locale}
      />

      <figure className="mx-auto mt-4 max-w-md">
        <Picture
          s={s}
          to={to}
          ghost={{
            earth: [g.departure, g.reunion],
            traveler: [g.departure, g.turn, g.reunion],
          }}
          revealed={revealed}
          swing={[
            [0, r.nowBefore],
            [0, r.nowAfter],
          ]}
          turn={g.turn}
          label={description}
          nowLabel={m.lab_tw_now_label({ value: year(s.travelerNow[1]) }, o)}
          locale={locale}
        />
        <figcaption
          className="mt-2 text-sm"
          aria-live="polite"
          data-testid="lab-description"
        >
          {description}
        </figcaption>
        {revealed && (
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
            {legend.map(([color, text]) => (
              <li key={text} className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className={`h-1 w-5 rounded ${color}`}
                />
                {text}
              </li>
            ))}
          </ul>
        )}
      </figure>

      <FrameSwitch
        label={m.lab_frame_label({}, o)}
        frames={[
          m.lab_tw_frame_earth({}, o),
          m.lab_tw_frame_out({}, o),
          m.lab_tw_frame_back({}, o),
        ]}
        value={frame}
        onChange={switchTo}
        disabled={!unlocked}
      />
      <LabControls c={c} locale={locale} />

      {revealed && (
        <>
          <div
            role="group"
            aria-label={m.lab_tw_moments({}, o)}
            className="mt-3 flex flex-wrap gap-2"
          >
            {MOMENTS.map((x) => (
              <button
                key={x.id}
                type="button"
                className={stopBtn}
                data-on={!c.clock.playing && c.clock.t === x.t}
                onClick={() => {
                  c.pause();
                  c.seek(x.t);
                }}
                data-testid={`tw-moment-${x.id}`}
              >
                {momentLabels[x.id]}
              </button>
            ))}
          </div>

          <table
            className="mt-4 w-full text-sm tabular-nums"
            data-testid="tw-counts"
          >
            <caption className="text-left font-semibold">
              {m.lab_tw_counts_heading({}, o)}
            </caption>
            <thead>
              <tr>
                <td />
                <th scope="col" className="text-left">
                  {m.lab_tw_twin_earth({}, o)}
                </th>
                <th scope="col" className="text-left">
                  {m.clock_traveler({}, o)}
                </th>
              </tr>
            </thead>
            <tbody>
              {row(
                ROWS.birthdays,
                m.lab_tw_birthdays({}, o),
                s.earthBirthdays.length,
                s.travelerBirthdays.length,
              )}
              {row(
                ROWS.signals,
                m.lab_tw_signals({}, o),
                received(s.fromTraveler),
                received(s.fromEarth),
              )}
            </tbody>
          </table>
          <p className="mt-3 text-sm" data-testid="tw-legs">
            {m.lab_tw_legs(
              {
                out: formatNumber(got.out, locale),
                back: formatNumber(got.back, locale),
              },
              o,
            )}
          </p>
          <p className="mt-2 text-sm" data-testid="tw-swing">
            {m.lab_tw_swing(
              { before: year(r.nowBefore), after: year(r.nowAfter) },
              o,
            )}
          </p>
        </>
      )}

      <fieldset className="mt-4" disabled={!unlocked}>
        <legend className="font-medium">
          {m.lab_tw_distance({}, o)}:{" "}
          <span data-testid="tw-d-value">{light(params.d)}</span>
        </legend>
        <input
          type="range"
          min={SPECS.d.min}
          max={SPECS.d.max}
          step={0.1}
          value={params.d}
          onChange={(e) =>
            setParams({ ...params, [DISTANCE]: Number(e.target.value) })
          }
          aria-label={m.lab_tw_distance({}, o)}
          aria-valuetext={light(params.d)}
          className="mt-2 w-full accent-indigo-600"
          data-testid="tw-d"
        />
        {stops(
          DISTANCE,
          DISTANCE_STOPS.map((d) => ({
            id: String(d),
            value: d,
            label: light(d),
          })),
        )}
      </fieldset>

      <fieldset className="mt-4" disabled={!unlocked}>
        <legend className="font-medium">
          {m.lab_tw_speed({}, o)}:{" "}
          <span data-testid="tw-sv-value">{speedText(params.sv, locale)}</span>
        </legend>
        <input
          type="range"
          min={SPECS.sv.min * 1000}
          max={SPECS.sv.max * 1000}
          step={1}
          value={Math.round(params.sv * 1000)}
          onChange={(e) =>
            setParams({ ...params, [SPEED]: Number(e.target.value) / 1000 })
          }
          aria-label={m.lab_tw_speed({}, o)}
          aria-valuetext={speedText(params.sv, locale)}
          className="mt-2 w-full accent-indigo-600"
          data-testid="tw-sv"
        />
        {stops(
          SPEED,
          SPEED_STOPS.map((x) => ({
            id: x.id,
            value: x.beta,
            label: pct(x.beta),
          })),
        )}
      </fieldset>

      <div className="mt-6">
        <LabWhy
          simple={<p>{m.lab_tw_why_simple({}, o)}</p>}
          curious={
            <>
              <section className="space-y-2">
                <h3 className="font-semibold">
                  {m.lab_tw_why_signals_heading({}, o)}
                </h3>
                <p>
                  {m.lab_tw_why_signals(
                    {
                      every: years(r.everyOut),
                      rate: sig(r.perYearBack),
                      seen: year(r.turnSeen),
                    },
                    o,
                  )}
                </p>
              </section>
              <section className="space-y-2">
                <h3 className="font-semibold">
                  {m.lab_tw_why_now_heading({}, o)}
                </h3>
                <p>
                  {m.lab_tw_why_now(
                    { before: year(r.nowBefore), after: year(r.nowAfter) },
                    o,
                  )}
                </p>
              </section>
            </>
          }
          mathIntro={m.diagram_why_math_intro({}, o)}
          steps={[
            {
              id: "proper",
              label: m.diagram_why_math_formula({}, o),
              tex: "\\tau = \\sqrt{t^2 - x^2}",
            },
            {
              id: "earth",
              label: m.diagram_why_math_earth({}, o),
              tex: `\\tau_{\\oplus} = \\sqrt{${tex(r.earth, locale)}^2 - 0^2} = ${tex(r.earth, locale)}`,
            },
            {
              id: "traveler",
              label: m.diagram_why_math_round({}, o),
              tex: `\\tau = 2\\sqrt{${tex(half, locale)}^2 - ${tex(p.d, locale)}^2} = ${tex(r.traveler, locale)}`,
            },
            {
              id: "now",
              label: m.lab_tw_math_now({}, o),
              tex: `t_{\\oplus} = t \\mp v\\,x = ${tex(half, locale)} \\mp ${tex(p.sv, locale)} \\times ${tex(p.d, locale)} = ${tex(r.nowBefore, locale)} \\to ${tex(r.nowAfter, locale)}`,
            },
          ]}
          locale={locale}
        />
      </div>
    </div>
  );
}

/** The split screen: both halves share the horizontal axis, so the ship is above its own line. */
function Picture({
  s,
  to,
  ghost,
  revealed,
  swing,
  turn,
  label,
  nowLabel,
  locale,
}: {
  s: Scene;
  to: Px;
  /** The whole trip, drawn faintly from the start. */
  ghost: { earth: readonly Event[]; traveler: readonly Event[] };
  revealed: boolean;
  /** The traveler's "now" on Earth just before and just after the turnaround. */
  swing: readonly [Event, Event];
  turn: Event;
  label: string;
  nowLabel: string;
  locale: Locale;
}) {
  const o = { locale };
  const [earthX, earthY] = to(s.earth);
  const [starX] = to(s.star);
  const [shipX, shipY] = to(s.ship);
  const [nowX, nowY] = to(s.travelerNow);
  const signals = [...s.fromEarth, ...s.fromTraveler];
  const inFlight = signals.filter((x) => !x.received).map((x) => x.head);
  const bottom = PLOT.y + PLOT.h;
  const nowLeft = nowX > VIEW.width / 2;
  return (
    <svg
      viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
      className="w-full rounded-lg bg-slate-50 dark:bg-slate-900"
      role="img"
      aria-label={label}
      data-testid="lab-scene"
      fontSize={11}
    >
      <defs>
        <clipPath id={CLIP}>
          <rect x={PLOT.x} y={PLOT.y} width={PLOT.w} height={PLOT.h} />
        </clipPath>
      </defs>

      {/* The trip */}
      <line
        x1={PLOT.x}
        y1={TRACK_Y}
        x2={PLOT.x + PLOT.w}
        y2={TRACK_Y}
        className="stroke-slate-300 dark:stroke-slate-700"
        strokeDasharray="4 4"
      />
      <circle
        cx={earthX}
        cy={TRACK_Y}
        r={8}
        className="fill-sky-500"
        data-testid="tw-earth"
        data-x={px(earthX)}
      />
      <text
        x={earthX}
        y={TRACK_Y + 22}
        textAnchor="middle"
        className="fill-current"
      >
        {m.clock_earth({}, o)}
      </text>
      <circle
        cx={starX}
        cy={TRACK_Y}
        r={6}
        className="fill-amber-400"
        data-testid="tw-star"
        data-x={px(starX)}
      />
      <text
        x={starX}
        y={TRACK_Y - 14}
        textAnchor="middle"
        className="fill-current"
      >
        {m.lab_tw_star({}, o)}
      </text>
      {revealed && (
        <path
          d={inFlight.map((e) => `M${px(to(e)[0])},${TRACK_Y}h0`).join("")}
          className={LIGHT_LINE}
          strokeWidth={4}
          strokeLinecap="round"
        />
      )}
      <polygon
        points="-9,-6 9,0 -9,6"
        transform={`translate(${px(shipX)} ${TRACK_Y}) scale(${s.heading} 1)`}
        className="fill-accent dark:fill-indigo-300"
        data-testid="tw-ship"
        data-x={px(shipX)}
        data-heading={s.heading}
      />

      {/* The diagram */}
      <rect
        x={PLOT.x}
        y={PLOT.y}
        width={PLOT.w}
        height={PLOT.h}
        className="fill-white stroke-slate-300 dark:fill-slate-950 dark:stroke-slate-600"
      />
      <g clipPath={CLIP_URL} fill="none">
        {[ghost.earth, ghost.traveler].map((line, i) => (
          <polyline
            key={i}
            points={points(to, line)}
            className="stroke-slate-300 dark:stroke-slate-700"
            strokeDasharray="3 4"
          />
        ))}
        {revealed && s.turned > 0 && (
          <polygon
            points={points(to, [
              turn,
              swing[0],
              s.turned < 1 ? s.travelerNow : swing[1],
            ])}
            className="fill-rose-500/15"
            data-testid="tw-wedge"
          />
        )}
        {revealed && (
          <path
            d={segments(
              to,
              signals.map((x) => [x.from, x.head]),
            )}
            className={LIGHT_LINE}
            data-testid="tw-signals"
            data-count={signals.length}
          />
        )}
        <polyline
          points={points(to, [ghost.earth[0] as Event, s.earth])}
          className={EARTH_LINE}
          strokeWidth={3}
          data-testid="tw-earth-line"
        />
        <polyline
          points={points(to, s.travelerLine)}
          className={SHIP_LINE}
          strokeWidth={3}
          strokeLinejoin="round"
          data-testid="tw-traveler-line"
        />
        {revealed && (
          <>
            <path
              d={segments(to, [[s.ship, s.travelerNow]])}
              className={NOW_LINE}
              strokeWidth={2}
              strokeDasharray="6 3"
              data-testid="tw-now"
              data-year={s.travelerNow[1].toFixed(2)}
            />
            <path
              d={dots(to, s.earthBirthdays)}
              className="stroke-sky-800 dark:stroke-sky-100"
              strokeWidth={6}
              strokeLinecap="round"
            />
            <path
              d={dots(to, s.travelerBirthdays)}
              className="stroke-indigo-950 dark:stroke-white"
              strokeWidth={6}
              strokeLinecap="round"
            />
          </>
        )}
      </g>
      <circle cx={earthX} cy={earthY} r={4} className="fill-sky-500" />
      <circle
        cx={shipX}
        cy={shipY}
        r={4}
        className="fill-accent dark:fill-indigo-300"
      />
      {revealed && (
        <text
          x={nowX + (nowLeft ? -8 : 8)}
          y={Math.max(nowY - 6, PLOT.y + 12)}
          textAnchor={nowLeft ? "end" : "start"}
          className="fill-rose-700 stroke-white font-semibold dark:fill-rose-300 dark:stroke-slate-950"
          strokeWidth={3}
          paintOrder="stroke"
          data-testid="tw-now-label"
        >
          {nowLabel}
        </text>
      )}
      <text x={PLOT.x} y={bottom + 15} className="fill-current">
        {`↑ ${m.lab_tw_axis_time({}, o)}`}
      </text>
      <text
        x={PLOT.x + PLOT.w}
        y={bottom + 15}
        textAnchor="end"
        className="fill-current"
      >
        {`${m.diagram_axis_distance({}, o)} →`}
      </text>
    </svg>
  );
}
