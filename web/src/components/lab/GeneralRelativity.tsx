import { type ReactNode, useState } from "react";
import { exploreUnlocked, type FlowState } from "../../lab/engine/flow";
import { blend } from "../../lab/engine/frames";
import { useLabUrl } from "../../lab/engine/useLabUrl";
import {
  prefersReducedMotion,
  useSimClock,
} from "../../lab/engine/useSimClock";
import {
  type Cabin,
  DURATION,
  ENTRY,
  FRAMES,
  GPS_QUESTION,
  gpsPerDay,
  HEIGHT,
  LINKS,
  type Params,
  PREDICTION,
  readings,
  type Scene,
  scene,
  shownCabins,
  SPECS,
  stationFlow,
  stationParams,
  STOPS,
  SUN_QUESTION,
  sunBend,
  WIDTH,
  worldOf,
} from "../../lab/general-relativity/scene";
import { formatNumber } from "../../lib/format";
import { type Locale, localeHref } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import { SPEED_OF_LIGHT, STANDARD_GRAVITY } from "../../physics";
import { formatAngle } from "../../scenarios/fabric/labels";
import { formatDistance } from "../../scenarios/gravity/gps";
import FrameSwitch from "./FrameSwitch";
import LabControls from "./LabControls";
import LabWhy from "./LabWhy";
import PredictReveal from "./PredictReveal";
import { Person } from "./primitives";
import { tex } from "./speedText";

const SWITCH_MS = 600;
/** Drawing units per metre; the floor is at y = 20, where the lab's person stands. */
const UNIT = 20;
const FLOOR = 20;
const HALF = (WIDTH * UNIT) / 2;
/** Centre of each cabin when both are shown. */
const CENTRE: Record<Cabin, number> = { planet: -45, space: 45 };
const STARS = [
  [-38, -50],
  [-35, -20],
  [-37, 12],
  [-12, -56],
  [18, -58],
  [36, -42],
  [38, -8],
  [35, 30],
  [-36, 36],
] as const;
const pill =
  "min-h-11 rounded-full border border-slate-300 px-3 text-sm data-[on=true]:border-accent data-[on=true]:bg-accent data-[on=true]:text-white disabled:opacity-50 dark:border-slate-600";
const linkStyle =
  "inline-flex min-h-11 items-center text-accent underline dark:text-indigo-300";

const OPTION = {
  straight: m.lab_gr_option_straight,
  down: m.lab_gr_option_down,
  up: m.lab_gr_option_up,
} as const;
const SUN_OPTION = {
  same: m.lab_gr_sun_same,
  twice: m.lab_gr_sun_twice,
  half: m.lab_gr_sun_half,
} as const;
const WORLD = {
  moon: m.lab_gr_moon,
  mars: m.lab_gr_mars,
  earth: m.lab_gr_earth,
} as const;
const ON_WORLD = {
  moon: m.lab_gr_on_moon,
  mars: m.lab_gr_on_mars,
  earth: m.lab_gr_on_earth,
} as const;
const SHOW = [
  m.lab_gr_show_both,
  m.lab_gr_show_planet,
  m.lab_gr_show_space,
] as const;

/** One closed cabin with its person, its surroundings and, once revealed, the light's path. */
function Elevator({
  cabin,
  x,
  s,
  light,
  label,
}: {
  cabin: Cabin;
  x: number;
  s: Scene;
  light: boolean;
  label: string;
}) {
  const lift = s.lift * UNIT;
  const entry = FLOOR - ENTRY * UNIT;
  const points = s.path.map(
    ([px, py]) => [px * UNIT - HALF, FLOOR - py * UNIT] as const,
  );
  const [headX, headY] = points.at(-1)!;
  return (
    <g transform={`translate(${x} 0)`} data-testid={`gr-${cabin}`}>
      {cabin === "space" &&
        STARS.map(([sx, sy]) => (
          <circle
            key={`${sx},${sy}`}
            cx={sx}
            cy={sy}
            r={0.8}
            className="fill-slate-400"
          />
        ))}
      <g
        transform={`translate(0 ${(-lift).toFixed(3)})`}
        data-testid={`gr-${cabin}-cabin`}
        data-lift={s.lift.toFixed(4)}
      >
        {cabin === "planet" ? (
          <path
            d={`M -43 ${FLOOR + 60} V ${FLOOR + 5} Q 0 ${FLOOR - 1} 43 ${FLOOR + 5} V ${FLOOR + 60} Z`}
            className="fill-emerald-200 dark:fill-emerald-900"
          />
        ) : (
          <path
            d={`M -9 ${FLOOR + 6} L 0 ${FLOOR + 20} L 9 ${FLOOR + 6} Z`}
            className="fill-amber-500"
          />
        )}
        <rect
          x={-HALF}
          y={FLOOR - HEIGHT * UNIT}
          width={2 * HALF}
          height={HEIGHT * UNIT}
          className="fill-white stroke-indigo-500 dark:fill-slate-950 dark:stroke-indigo-400"
          strokeWidth={2.5}
        />
        {cabin === "space" && (
          <rect
            x={-10}
            y={FLOOR}
            width={20}
            height={6}
            className="fill-slate-500"
          />
        )}
        <Person x={0} y={FLOOR - 1} testId={`gr-${cabin}-person`} />
        {/* The height where the light came in, marked on both walls. */}
        <line
          x1={-HALF}
          x2={HALF}
          y1={entry}
          y2={entry}
          className="stroke-slate-400"
          strokeWidth={0.7}
          strokeDasharray="2 2"
        />
      </g>
      <path
        d={`M ${-HALF - 12} ${entry} H ${-HALF - 3} m -4 -3 l 4 3 l -4 3`}
        className="stroke-amber-500"
        strokeWidth={1.5}
        fill="none"
      />
      {light && (
        <>
          <polyline
            points={points
              .map(([a, b]) => `${a.toFixed(2)},${b.toFixed(2)}`)
              .join(" ")}
            className="stroke-amber-500"
            strokeWidth={1.8}
            fill="none"
          />
          <circle
            cx={headX}
            cy={headY}
            r={2.4}
            className="fill-amber-500"
            data-testid={`gr-${cabin}-light`}
            data-x={s.light.toFixed(4)}
            data-drop={(ENTRY - s.path.at(-1)![1]).toFixed(4)}
          />
        </>
      )}
      <text
        x={0}
        y={FLOOR + 27}
        textAnchor="middle"
        fontSize={7}
        className="fill-slate-900 dark:fill-slate-100"
      >
        {label}
      </text>
    </g>
  );
}

/** One more question on the page: prediction, verdict, then the answer and where it leads. */
function Station({
  id,
  heading,
  question,
  options,
  correct,
  mistake,
  flow,
  onFlow,
  answer,
  locale,
}: {
  id: string;
  heading: string;
  question: string;
  options: readonly string[];
  correct: number;
  mistake: string;
  flow: FlowState;
  onFlow: (f: FlowState) => void;
  answer: ReactNode;
  locale: Locale;
}) {
  return (
    <section className="mt-8" aria-labelledby={`${id}-heading`}>
      <h2 id={`${id}-heading`} className="text-xl font-bold">
        {heading}
      </h2>
      <PredictReveal
        flow={flow}
        // No scene to unlock here: the answer opens right away.
        onFlow={(f) => onFlow(f.step === "reveal" ? { ...f, step: "explore" } : f)}
        question={question}
        options={options}
        correct={correct}
        mistake={mistake}
        locale={locale}
        testId={id}
      />
      {flow.step === "explore" && (
        <div className="mt-3" data-testid={`${id}-answer`}>
          {answer}
        </div>
      )}
    </section>
  );
}

/** Lab module 7 (SPEC lab-general-relativity): Einstein's elevator, then the Sun and GPS. */
export default function GeneralRelativity({ locale }: { locale: Locale }) {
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
  // Until the visitor explores, the scene is the question's: 1 g, seen from inside.
  const p: Params = unlocked ? params : { ...params, ac: STANDARD_GRAVITY, pl: 0 };
  const shownFrame = unlocked ? frame : 0;
  const s = scene(c.clock.t, p, unlocked ? blend(from, frame, k) : 0);
  const cabins = revealed ? shownCabins(p.pl) : (["planet"] as const);
  const alone = cabins.length === 1;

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
      c.restart();
      c.play();
    }
  }

  const set = (change: Partial<Params>) => setParams({ ...params, ...change });
  const n = (x: number, digits = 3) =>
    formatNumber(x, locale, { maximumSignificantDigits: digits });
  const acText = (ac: number) =>
    m.lab_gr_ms2(
      { value: formatNumber(ac, locale, { maximumFractionDigits: 2 }) },
      o,
    );
  const acceleration = acText(p.ac);
  const world = worldOf(p.ac);
  const label: Record<Cabin, string> = {
    planet: world ? ON_WORLD[world]({}, o) : m.lab_gr_on_planet({}, o),
    space: m.lab_gr_in_space({}, o),
  };
  // Mid-sentence: only the first letter changes, place names keep theirs.
  const first = label[cabins[0]!];
  const place = first.charAt(0).toLocaleLowerCase(locale) + first.slice(1);
  const description = !revealed
    ? m.lab_gr_describe_question({}, o)
    : shownFrame === 0
      ? alone
        ? m.lab_gr_describe_inside_one({ place, acceleration }, o)
        : m.lab_gr_describe_inside_both({ acceleration }, o)
      : alone
        ? m.lab_gr_describe_outside_one({ place, acceleration }, o)
        : m.lab_gr_describe_outside_both({ acceleration }, o);

  const r = readings(p);
  const width = formatNumber(WIDTH, locale);
  const bend = sunBend();
  const gps = gpsPerDay();
  const link = (href: string, text: string, id: string) => (
    <a href={localeHref(locale, href)} className={linkStyle} data-testid={id}>
      {text}
    </a>
  );

  return (
    <div
      data-testid="general-relativity"
      data-loaded={ready}
      data-frame={shownFrame}
      data-step={flow.step}
    >
      <PredictReveal
        flow={flow}
        onFlow={onFlow}
        question={m.lab_gr_question({}, o)}
        options={PREDICTION.options.map((id) => OPTION[id]({}, o))}
        correct={PREDICTION.correct}
        mistake={m.lab_gr_mistake({}, o)}
        locale={locale}
      />

      <figure className="mt-4">
        <svg
          viewBox={alone ? "-50 -64 100 114" : "-90 -64 180 114"}
          className={`mx-auto w-full rounded-lg bg-slate-50 dark:bg-slate-900 ${alone ? "max-w-sm" : "max-w-2xl"}`}
          role="img"
          aria-label={description}
          data-testid="lab-scene"
        >
          {cabins.map((cabin) => (
            <Elevator
              key={cabin}
              cabin={cabin}
              x={alone ? 0 : CENTRE[cabin]}
              s={s}
              light={revealed}
              label={label[cabin]}
            />
          ))}
        </svg>
        <figcaption
          className="mt-2 text-sm"
          aria-live="polite"
          data-testid="lab-description"
        >
          {description}
        </figcaption>
      </figure>

      <FrameSwitch
        label={m.lab_frame_label({}, o)}
        frames={[m.lab_gr_frame_inside({}, o), m.lab_gr_frame_outside({}, o)]}
        value={shownFrame}
        onChange={switchTo}
        disabled={!unlocked}
      />
      <LabControls c={c} locale={locale} />

      <fieldset className="mt-4" disabled={!unlocked}>
        <legend className="font-medium">{m.lab_gr_places({}, o)}</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {SHOW.map((text, i) => (
            <button
              key={i}
              type="button"
              className={pill}
              aria-pressed={Math.round(p.pl) === i}
              data-on={Math.round(p.pl) === i}
              onClick={() => set({ pl: i })}
              data-testid={`gr-show-${i}`}
            >
              {text({}, o)}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-4" disabled={!unlocked}>
        <legend className="font-medium">
          {m.lab_gr_acceleration({}, o)}:{" "}
          <span data-testid="gr-ac-value">{acceleration}</span>
        </legend>
        <input
          type="range"
          min={SPECS.ac.min}
          max={SPECS.ac.max}
          step={0.1}
          value={p.ac}
          onChange={(e) => set({ ac: Number(e.target.value) })}
          aria-label={m.lab_gr_acceleration({}, o)}
          aria-valuetext={acceleration}
          className="mt-2 w-full accent-indigo-600"
          data-testid="gr-ac"
        />
        <div className="mt-2 flex flex-wrap gap-2">
          {STOPS.map((stop) => (
            <button
              key={stop.id}
              type="button"
              className={pill}
              data-on={world === stop.id}
              onClick={() => set({ ac: stop.g })}
              data-testid={`gr-ac-stop-${stop.id}`}
            >
              {WORLD[stop.id]({}, o)}
            </button>
          ))}
        </div>
      </fieldset>

      {revealed && (
        <>
          <table className="mt-4 w-full text-sm" data-testid="gr-readings">
            <caption className="text-left font-semibold">
              {m.lab_gr_readings({}, o)}
            </caption>
            <thead>
              <tr>
                <td />
                {cabins.map((cabin) => (
                  <th key={cabin} scope="col" className="pr-2 text-left">
                    {label[cabin]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="align-top">
                <th scope="row" className="py-1 pr-2 text-left font-medium">
                  {m.lab_gr_row_time({}, o)}
                </th>
                {cabins.map((cabin) => (
                  <td key={cabin} data-testid={`gr-time-${cabin}`}>
                    {m.lab_gr_ns({ value: n(r.time * 1e9) }, o)}
                  </td>
                ))}
              </tr>
              <tr className="align-top">
                <th scope="row" className="py-1 pr-2 text-left font-medium">
                  {m.lab_gr_row_drop({}, o)}
                </th>
                {cabins.map((cabin) => (
                  <td key={cabin} data-testid={`gr-drop-${cabin}`}>
                    {n(r.drop * 1e15, 2)}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
          <p className="mt-2 text-sm" data-testid="gr-enlarged">
            {m.lab_gr_enlarged({ width }, o)}
          </p>
        </>
      )}

      <div className="mt-6">
        <LabWhy
          simple={<p>{m.lab_gr_why_simple({}, o)}</p>}
          curious={
            <>
              <h3 className="font-semibold">
                {m.lab_gr_why_principle_heading({}, o)}
              </h3>
              <p>{m.lab_gr_why_principle({}, o)}</p>
              <h3 className="font-semibold">
                {m.lab_gr_why_eclipse_heading({}, o)}
              </h3>
              <p>{m.lab_gr_why_eclipse({}, o)}</p>
            </>
          }
          mathIntro={m.lab_gr_math_intro({ width, acceleration }, o)}
          steps={[
            {
              id: "time",
              label: m.lab_gr_math_time({}, o),
              tex: `t = \\frac{L}{c} = ${tex(r.time * 1e9, locale)}\\ \\mathrm{ns}`,
            },
            {
              id: "drop",
              label: m.lab_gr_math_drop({}, o),
              tex: `d = \\tfrac{1}{2} a t^2 = ${tex(r.drop * 1e15, locale, 3)} \\times 10^{-15}\\ \\mathrm{m}`,
            },
            {
              id: "sun",
              label: m.lab_gr_math_sun({}, o),
              tex: `\\alpha = \\frac{4GM}{R c^2} = ${tex((bend.full * 180 * 3600) / Math.PI, locale, 3)}''`,
            },
          ]}
          locale={locale}
        />
      </div>

      {revealed && (
        <>
          <Station
            id="gr-sun"
            heading={m.lab_gr_sun_heading({}, o)}
            question={m.lab_gr_sun_question(
              { half: formatAngle(bend.elevator, locale) },
              o,
            )}
            options={SUN_QUESTION.options.map((id) => SUN_OPTION[id]({}, o))}
            correct={SUN_QUESTION.correct}
            mistake={m.lab_gr_sun_mistake({}, o)}
            flow={stationFlow(params.sa, params.ss)}
            onFlow={(f) => {
              const [sa, ss] = stationParams(f);
              set({ sa, ss });
            }}
            answer={
              <>
                <p>
                  {m.lab_gr_sun_answer(
                    { angle: formatAngle(bend.full, locale) },
                    o,
                  )}
                </p>
                <ul>
                  <li>{link(LINKS.grid, m.lab_gr_link_grid({}, o), "gr-link-grid")}</li>
                  <li>{link(LINKS.light, m.lab_gr_link_light({}, o), "gr-link-light")}</li>
                  <li>{link(LINKS.orbit, m.lab_gr_link_orbit({}, o), "gr-link-orbit")}</li>
                </ul>
              </>
            }
            locale={locale}
          />
          <Station
            id="gr-gps"
            heading={m.lab_gr_gps_heading({}, o)}
            question={m.lab_gr_gps_question({}, o)}
            options={GPS_QUESTION.options.map((x) =>
              m.lab_gr_gps_option({ distance: formatDistance(x, locale) }, o),
            )}
            correct={GPS_QUESTION.correct}
            mistake={m.lab_gr_gps_mistake({ drift: n(gps.microseconds, 2), meters: n(SPEED_OF_LIGHT * 1e-6, 1) }, o)}
            flow={stationFlow(params.ga, params.gs)}
            onFlow={(f) => {
              const [ga, gs] = stationParams(f);
              set({ ga, gs });
            }}
            answer={
              <>
                <p>
                  {m.lab_gr_gps_answer(
                    { distance: formatDistance(gps.meters, locale) },
                    o,
                  )}
                </p>
                <p>{link(LINKS.gps, m.lab_gr_link_gps({}, o), "gr-link-gps")}</p>
              </>
            }
            locale={locale}
          />
        </>
      )}
    </div>
  );
}
