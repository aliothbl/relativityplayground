import { useEffect, useMemo, useState } from "react";
import { decodeLab, encodeLab } from "../../lab/engine/codec";
import { exploreUnlocked, type FlowState } from "../../lab/engine/flow";
import { blend } from "../../lab/engine/frames";
import {
  prefersReducedMotion,
  useSimClock,
} from "../../lab/engine/useSimClock";
import {
  type ClockView,
  DURATION,
  FRAMES,
  MAX_BETA,
  MIRROR_STOPS,
  type Params,
  positions,
  PREDICTION,
  readings,
  SPECS,
  TRAIN_STOPS,
  triangle,
  VIEW,
} from "../../lab/light-clock/scene";
import { formatNumber } from "../../lib/format";
import { type Locale, localeHref } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import { DEFAULT_STATE, encodeState } from "../../scenarios/space-trip/state";
import FrameSwitch from "./FrameSwitch";
import LabControls from "./LabControls";
import LabWhy from "./LabWhy";
import PredictReveal from "./PredictReveal";
import { Mirror, Photon, Platform, Train } from "./primitives";
import { speedText, tex } from "./speedText";

const SWITCH_MS = 600;
const TRAIN: keyof Params = "tv";
const MIRRORS: keyof Params = "d";
/** Scene layout (y down, m): the train clock's bottom mirror, the car roof, the platform. */
const TRAIN_FLOOR = 2;
const CAR_TOP = -56;
const PLATFORM_Y = 92;
const PLATFORM_FLOOR = PLATFORM_Y - 4;
/** Triangle labels: physics notation, the same in every language. */
const LEG_REST = "ct₀";
const LEG_TRAVEL = "vt";
const HYPOTENUSE = "ct";
const stopBtn =
  "min-h-11 rounded-full border border-slate-300 px-3 text-sm data-[on=true]:border-accent data-[on=true]:bg-accent data-[on=true]:text-white disabled:opacity-50 dark:border-slate-600";

/** One light clock: two mirrors `d` apart joined by thin posts, the zigzag so far, the photon. */
function Clock({
  view,
  floor,
  d,
  trail,
  testId,
}: {
  view: ClockView;
  floor: number;
  d: number;
  trail: boolean;
  testId: string;
}) {
  const { x, h, mirrorHalf } = view;
  return (
    <g data-testid={testId} data-x={x.toFixed(2)} data-h={h.toFixed(2)}>
      <line
        x1={x - mirrorHalf}
        y1={floor}
        x2={x - mirrorHalf}
        y2={floor - d}
        className="stroke-slate-300 dark:stroke-slate-500"
        strokeWidth={1}
      />
      <line
        x1={x + mirrorHalf}
        y1={floor}
        x2={x + mirrorHalf}
        y2={floor - d}
        className="stroke-slate-300 dark:stroke-slate-500"
        strokeWidth={1}
      />
      <Mirror x={x} y={floor + 3} w={2 * mirrorHalf} facing="up" />
      <Mirror x={x} y={floor - d - 3} w={2 * mirrorHalf} facing="down" />
      {trail ? (
        <Photon
          x={x}
          y={floor - h}
          trail={view.trail.map(([px, ph]) => [px, floor - ph])}
        />
      ) : (
        <Photon x={x} y={floor - h} />
      )}
    </g>
  );
}

/** Lab module 2 (SPEC lab-light-clock): a light clock on the train and one on the platform. */
export default function LightClock({ locale }: { locale: Locale }) {
  const o = { locale };
  const initial = useMemo(
    () =>
      decodeLab<Params>(
        typeof location === "undefined" ? "" : location.search,
        SPECS,
        FRAMES,
      ),
    [],
  );
  const [flow, setFlow] = useState<FlowState>(initial.flow);
  const [params, setParams] = useState<Params>(initial.params);
  const [frame, setFrame] = useState(initial.frame);
  const [from, setFrom] = useState(initial.frame);
  const [k, setK] = useState(1);
  const c = useSimClock(DURATION, { rate: initial.rate, t: initial.t ?? 0 });
  const unlocked = exploreUnlocked(flow);
  // Until the reveal the scene is the question's: the train at 60%.
  const p: Params = unlocked ? params : { ...params, tv: PREDICTION.trainBeta };

  useEffect(() => {
    const q = encodeLab<Params>(
      {
        flow,
        frame,
        rate: c.clock.rate,
        t: c.clock.playing ? null : c.clock.t,
        params,
      },
      SPECS,
    );
    history.replaceState(null, "", location.pathname + q + location.hash);
  }, [
    flow,
    frame,
    params,
    c.clock.rate,
    c.clock.playing,
    c.clock.playing ? 0 : c.clock.t,
  ]);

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

  const r = readings(p);
  const a = positions(p, from, c.clock.t);
  const b = positions(p, frame, c.clock.t);
  const mix = (u: number, v: number) => blend(u, v, k);
  const mixClock = (u: ClockView, v: ClockView): ClockView => ({
    ...v,
    x: mix(u.x, v.x),
    h: mix(u.h, v.h),
    mirrorHalf: mix(u.mirrorHalf, v.mirrorHalf),
  });
  const train = mixClock(a.train, b.train);
  const platform = mixClock(a.platform, b.platform);
  const car = [mix(a.car[0], b.car[0]), mix(a.car[1], b.car[1])] as const;
  const ends = [
    mix(a.platformEnds[0], b.platformEnds[0]),
    mix(a.platformEnds[1], b.platformEnds[1]),
  ] as const;
  const posts = b.posts.map((x, i) => mix(a.posts[i] ?? x, x));
  const settled = k >= 1;
  const revealed = flow.step === "reveal" || unlocked;
  const gamma = formatNumber(r.gamma, locale, { maximumFractionDigits: 3 });
  const tri = triangle(p);
  const showTriangle =
    revealed && settled && frame === 0 && b.train.trail.length > 2;
  const description =
    frame === 0
      ? m.lab_lc_description_platform(
          { train: speedText(p.tv, locale), gamma },
          o,
        )
      : m.lab_lc_description_train(
          { train: speedText(p.tv, locale), gamma },
          o,
        );
  const bridge = `${localeHref(locale, "/space-trip/")}?${encodeState({
    ...DEFAULT_STATE,
    gap: Math.min(1 - params.tv, 1 - 1e-9),
  }).toString()}`;

  const pct = (x: number) =>
    formatNumber(x, locale, { style: "percent", maximumFractionDigits: 1 });
  const meters = (x: number) =>
    m.lab_meters({ value: formatNumber(x, locale) }, o);
  const stops = (
    key: keyof Params,
    list: readonly { id: string; value: number; label: string }[],
  ) => (
    <div className="mt-2 flex flex-wrap gap-2">
      {list.map((s) => (
        <button
          key={s.id}
          type="button"
          className={stopBtn}
          data-on={params[key] === s.value}
          onClick={() => setParams({ ...params, [key]: s.value })}
          data-testid={`lc-${key}-stop-${s.id}`}
        >
          {s.label}
        </button>
      ))}
    </div>
  );
  const t0 = (r.properTick / 2) * 1e9;
  const t1 = (r.observedTick / 2) * 1e9;
  const nanoseconds = "\\text{ ns}";
  const metres = "\\text{ m}";

  return (
    <div data-testid="light-clock" data-frame={frame} data-step={flow.step}>
      <PredictReveal
        flow={flow}
        onFlow={onFlow}
        question={m.lab_lc_question({}, o)}
        options={[
          m.lab_lc_option_train({}, o),
          m.lab_lc_option_platform({}, o),
          m.lab_lc_option_same({}, o),
        ]}
        correct={PREDICTION.correct}
        mistake={m.lab_lc_mistake({}, o)}
        locale={locale}
      />

      <figure className="mt-4">
        <svg
          viewBox={`${-VIEW} -62 ${2 * VIEW} 166`}
          className="w-full rounded-lg bg-slate-50 dark:bg-slate-900"
          role="img"
          aria-label={description}
          data-testid="lab-scene"
        >
          <line
            x1={-VIEW}
            y1={21}
            x2={VIEW}
            y2={21}
            className="stroke-slate-400"
            strokeWidth={2}
          />
          <Platform x0={ends[0]} x1={ends[1]} y={PLATFORM_Y} />
          {posts.map((x, i) => (
            <line
              key={i}
              x1={x}
              y1={PLATFORM_Y}
              x2={x}
              y2={PLATFORM_Y + 10}
              className="stroke-slate-500"
            />
          ))}
          <Train x0={car[0]} x1={car[1]} top={CAR_TOP} windows={false} />
          <Clock
            view={train}
            floor={TRAIN_FLOOR}
            d={p.d}
            trail={settled}
            testId="lc-train-clock"
          />
          <Clock
            view={platform}
            floor={PLATFORM_FLOOR}
            d={p.d}
            trail={settled}
            testId="lc-platform-clock"
          />
          {showTriangle && (
            <g data-testid="lc-triangle" fontSize={14} className="fill-current">
              <polygon
                points={`${tri.x0},${TRAIN_FLOOR} ${tri.x1},${TRAIN_FLOOR - tri.h} ${tri.x1},${TRAIN_FLOOR}`}
                className="fill-amber-200/40 stroke-amber-600"
                strokeWidth={1.5}
              />
              <text x={tri.x1 + 3} y={TRAIN_FLOOR - tri.h / 2}>
                {LEG_REST}
              </text>
              <text
                x={(tri.x0 + tri.x1) / 2}
                y={TRAIN_FLOOR + 12}
                textAnchor="middle"
              >
                {LEG_TRAVEL}
              </text>
              <text
                x={(tri.x0 + tri.x1) / 2 - 4}
                y={TRAIN_FLOOR - tri.h / 2 - 2}
                textAnchor="end"
              >
                {HYPOTENUSE}
              </text>
            </g>
          )}
        </svg>
        <figcaption
          className="mt-2 text-sm"
          aria-live="polite"
          data-testid="lab-description"
        >
          {description}
        </figcaption>
      </figure>

      <table className="mt-4 w-full text-sm" data-testid="lc-counters">
        <caption className="text-left font-semibold">
          {m.lab_lc_counters({}, o)}
        </caption>
        <thead>
          <tr>
            <th scope="col" className="text-left">
              {m.lab_lc_clock({}, o)}
            </th>
            <th scope="col" className="text-left">
              {m.lab_lc_ticks({}, o)}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row" className="text-left font-normal">
              {m.lab_lc_clock_train({}, o)}
            </th>
            <td data-testid="lc-train-ticks" className="font-semibold">
              {revealed ? b.train.ticks : m.lab_hidden_value({}, o)}
            </td>
          </tr>
          <tr>
            <th scope="row" className="text-left font-normal">
              {m.lab_lc_clock_platform({}, o)}
            </th>
            <td data-testid="lc-platform-ticks" className="font-semibold">
              {revealed ? b.platform.ticks : m.lab_hidden_value({}, o)}
            </td>
          </tr>
        </tbody>
      </table>
      <p className="mt-2 text-sm" data-testid="lc-gamma">
        {m.lab_lc_gamma(
          { value: revealed ? gamma : m.lab_hidden_value({}, o) },
          o,
        )}
      </p>

      <FrameSwitch
        label={m.lab_frame_label({}, o)}
        frames={[m.lab_frame_platform({}, o), m.lab_frame_train({}, o)]}
        value={frame}
        onChange={switchTo}
        disabled={!unlocked}
      />
      <LabControls c={c} locale={locale} />

      <fieldset className="mt-4" disabled={!unlocked}>
        <legend className="font-medium">
          {m.lab_lc_train_speed({}, o)}:{" "}
          <span data-testid="lc-tv-value">{speedText(params.tv, locale)}</span>
        </legend>
        <input
          type="range"
          min={0}
          max={MAX_BETA * 1000}
          step={1}
          value={Math.round(params.tv * 1000)}
          onChange={(e) =>
            setParams({ ...params, [TRAIN]: Number(e.target.value) / 1000 })
          }
          aria-label={m.lab_lc_train_speed({}, o)}
          aria-valuetext={speedText(params.tv, locale)}
          className="mt-2 w-full accent-indigo-600"
          data-testid="lc-tv"
        />
        {stops(
          TRAIN,
          TRAIN_STOPS.map((s) => ({
            id: s.id,
            value: s.beta,
            label: pct(s.beta),
          })),
        )}
      </fieldset>

      <fieldset className="mt-4" disabled={!unlocked}>
        <legend className="font-medium">
          {m.lab_lc_mirror_distance({}, o)}:{" "}
          <span data-testid="lc-d-value">{meters(params.d)}</span>
        </legend>
        <input
          type="range"
          min={SPECS.d.min}
          max={SPECS.d.max}
          step={1}
          value={params.d}
          onChange={(e) =>
            setParams({ ...params, [MIRRORS]: Number(e.target.value) })
          }
          aria-label={m.lab_lc_mirror_distance({}, o)}
          aria-valuetext={meters(params.d)}
          className="mt-2 w-full accent-indigo-600"
          data-testid="lc-d"
        />
        {stops(
          MIRRORS,
          MIRROR_STOPS.map((d) => ({
            id: String(d),
            value: d,
            label: meters(d),
          })),
        )}
        <p className="mt-2 text-sm">{m.lab_lc_mirror_hint({}, o)}</p>
      </fieldset>

      {unlocked && (
        <p className="mt-6">
          <a
            href={bridge}
            className="inline-flex min-h-11 items-center rounded-full bg-accent px-4 font-medium text-white"
            data-testid="lc-bridge"
          >
            {m.lab_lc_bridge({}, o)}
          </a>
        </p>
      )}

      <div className="mt-6">
        <LabWhy
          simple={<p>{m.lab_lc_why_simple({}, o)}</p>}
          curious={
            <>
              <h3 className="font-semibold">
                {m.lab_lc_why_curious_heading({}, o)}
              </h3>
              <p>{m.lab_lc_why_curious({}, o)}</p>
            </>
          }
          mathIntro={m.lab_lc_math_intro({}, o)}
          steps={[
            {
              id: "pythagoras",
              label: m.lab_lc_math_pythagoras({}, o),
              tex: `(ct)^2 = (ct_0)^2 + (vt)^2 \\;\\Rightarrow\\; (${tex(r.path, locale)}${metres})^2 = (${tex(r.restLeg, locale)}${metres})^2 + (${tex(r.travelLeg, locale)}${metres})^2`,
            },
            {
              id: "solve",
              label: m.lab_lc_math_solve({}, o),
              tex: `t = \\frac{t_0}{\\sqrt{1 - v^2/c^2}} = \\gamma\\, t_0`,
            },
            {
              id: "numbers",
              label: m.lab_lc_math_numbers({}, o),
              tex: `\\gamma = \\frac{1}{\\sqrt{1 - ${tex(p.tv, locale)}^2}} = ${tex(r.gamma, locale)} \\;\\Rightarrow\\; t = ${tex(r.gamma, locale)} \\times ${tex(t0, locale)}${nanoseconds} = ${tex(t1, locale)}${nanoseconds}`,
            },
          ]}
          locale={locale}
        />
      </div>
    </div>
  );
}
