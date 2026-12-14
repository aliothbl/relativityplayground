import { useEffect, useMemo, useState } from "react";
import { decodeLab, encodeLab } from "../../lab/engine/codec";
import { exploreUnlocked, type FlowState } from "../../lab/engine/flow";
import { blend } from "../../lab/engine/frames";
import {
  prefersReducedMotion,
  useSimClock,
} from "../../lab/engine/useSimClock";
import {
  BALL_STOPS,
  betaToKilometersPerHour,
  chart,
  DURATION,
  FRAMES,
  MAX_BETA,
  type Params,
  positions,
  PREDICTION,
  readings,
  SPECS,
  TRAIN_STOPS,
  VIEW,
} from "../../lab/train-light/scene";
import { formatNumber } from "../../lib/format";
import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import FrameSwitch from "./FrameSwitch";
import LabControls from "./LabControls";
import LabWhy from "./LabWhy";
import PredictReveal from "./PredictReveal";
import { Person, Photon, Platform, Radar, Train } from "./primitives";

const SWITCH_MS = 600;
const TRAIN: keyof Params = "tv";
const BALL: keyof Params = "bv";
const stopBtn =
  "min-h-11 rounded-full border border-slate-300 px-3 text-sm data-[on=true]:border-accent data-[on=true]:bg-accent data-[on=true]:text-white disabled:opacity-50 dark:border-slate-600";

/** A speed as people read it: km/h below 0.01% of c, otherwise a percentage of c. */
export function speedText(beta: number, locale: Locale): string {
  const o = { locale };
  if (beta > 0 && beta < 1e-4) {
    return m.lab_kmh(
      {
        value: formatNumber(Math.round(betaToKilometersPerHour(beta)), locale),
      },
      o,
    );
  }
  const pct = formatNumber(beta, locale, {
    style: "percent",
    maximumFractionDigits: 1,
  });
  return m.lab_percent_c({ value: pct }, o);
}

/** Lab module 1 (SPEC lab-train-light): the train, the ball, the flashlight and the platform radar. */
export default function TrainLight({ locale }: { locale: Locale }) {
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
  // Until the reveal the scene is the question's: the train at 80%.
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
  const train = [
    mix(a.train[0], b.train[0]),
    mix(a.train[1], b.train[1]),
  ] as const;
  const platform = [
    mix(a.platform[0], b.platform[0]),
    mix(a.platform[1], b.platform[1]),
  ] as const;
  const ballX = mix(a.ball, b.ball);
  const lightX = mix(a.light, b.light);
  const revealed = flow.step === "reveal" || unlocked;
  const ballView = frame === 0 ? r.ball : p.bv;
  const description =
    frame === 0
      ? m.lab_tl_description_platform(
          { train: speedText(p.tv, locale), ball: speedText(r.ball, locale) },
          o,
        )
      : m.lab_tl_description_train(
          { train: speedText(p.tv, locale), ball: speedText(p.bv, locale) },
          o,
        );

  const slider = (
    key: keyof Params,
    label: string,
    stops: readonly { id: string; beta: number }[],
    stopLabel: (id: string) => string,
  ) => (
    <fieldset className="mt-4" disabled={!unlocked}>
      <legend className="font-medium">
        {label}:{" "}
        <span data-testid={`tl-${key}-value`}>
          {speedText(params[key], locale)}
        </span>
      </legend>
      <input
        type="range"
        min={0}
        max={MAX_BETA * 1000}
        step={1}
        value={Math.round(params[key] * 1000)}
        onChange={(e) =>
          setParams({ ...params, [key]: Number(e.target.value) / 1000 })
        }
        aria-label={label}
        aria-valuetext={speedText(params[key], locale)}
        className="mt-2 w-full accent-indigo-600"
        data-testid={`tl-${key}`}
      />
      <div className="mt-2 flex flex-wrap gap-2">
        {stops.map((s) => (
          <button
            key={s.id}
            type="button"
            className={stopBtn}
            data-on={params[key] === s.beta}
            onClick={() => setParams({ ...params, [key]: s.beta })}
            data-testid={`tl-${key}-stop-${s.id}`}
          >
            {stopLabel(s.id)}
          </button>
        ))}
      </div>
    </fieldset>
  );

  const pct = (x: number) =>
    formatNumber(x, locale, { style: "percent", maximumFractionDigits: 0 });
  const pts = chart(p.bv);
  const cx = (tv: number) => 30 + (tv / MAX_BETA) * 260;
  const cy = (w: number) => 130 - (w / 2) * 110;

  return (
    <div data-testid="train-light" data-frame={frame} data-step={flow.step}>
      <PredictReveal
        flow={flow}
        onFlow={onFlow}
        question={m.lab_tl_question({}, o)}
        options={PREDICTION.options.map((x) =>
          m.lab_percent_c({ value: pct(x) }, o),
        )}
        correct={PREDICTION.correct}
        mistake={m.lab_tl_mistake({}, o)}
        locale={locale}
      />

      <figure className="mt-4">
        <svg
          viewBox={`${-VIEW} -70 ${2 * VIEW} 110`}
          className="w-full rounded-lg bg-slate-50 dark:bg-slate-900"
          role="img"
          aria-label={description}
          data-testid="lab-scene"
        >
          <Platform x0={platform[0]} x1={platform[1]} />
          <Radar x={platform[1] - 20} />
          <Person x={platform[1] - 45} testId="lab-person-platform" />
          <Train x0={train[0]} x1={train[1]} />
          <Person
            x={(train[0] + train[1]) / 2}
            y={10}
            testId="lab-person-train"
          />
          <g data-testid="tl-ball" data-x={ballX.toFixed(2)}>
            <circle cx={ballX} cy={-30} r={5} className="fill-rose-500" />
          </g>
          {revealed && <Photon x={lightX} y={-45} />}
        </svg>
        <figcaption
          className="mt-2 text-sm"
          aria-live="polite"
          data-testid="lab-description"
        >
          {description}
        </figcaption>
      </figure>

      <table className="mt-4 w-full text-sm" data-testid="tl-readings">
        <caption className="text-left font-semibold">
          {m.lab_tl_radar({}, o)}
        </caption>
        <thead>
          <tr>
            <th scope="col" />
            <th scope="col" className="text-left">
              {m.lab_tl_newton({}, o)}
            </th>
            <th scope="col" className="text-left">
              {m.lab_tl_measured({}, o)}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row" className="text-left">
              {m.lab_tl_ball({}, o)}
            </th>
            <td data-testid="tl-newton-ball">
              {speedText(r.newtonBall, locale)}
            </td>
            <td data-testid="tl-ball-measured" className="font-semibold">
              {speedText(r.ball, locale)}
            </td>
          </tr>
          <tr>
            <th scope="row" className="text-left">
              {m.lab_tl_light({}, o)}
            </th>
            <td data-testid="tl-newton-light">
              {revealed
                ? speedText(r.newtonLight, locale)
                : m.lab_hidden_value({}, o)}
            </td>
            <td data-testid="tl-light-measured" className="font-semibold">
              {revealed
                ? speedText(r.light, locale)
                : m.lab_hidden_value({}, o)}
            </td>
          </tr>
        </tbody>
      </table>

      <FrameSwitch
        label={m.lab_frame_label({}, o)}
        frames={[m.lab_frame_platform({}, o), m.lab_frame_train({}, o)]}
        value={frame}
        onChange={switchTo}
        disabled={!unlocked}
      />
      <LabControls c={c} locale={locale} />

      {slider(TRAIN, m.lab_tl_train_speed({}, o), TRAIN_STOPS, (id) =>
        id === "bullet" ? m.lab_tl_stop_bullet({}, o) : pct(Number(id) / 100),
      )}
      {slider(BALL, m.lab_tl_ball_speed({}, o), BALL_STOPS, (id) =>
        id === "throw" ? m.lab_tl_stop_throw({}, o) : pct(Number(id) / 100),
      )}

      <figure className="mt-6" data-testid="tl-chart">
        <figcaption className="font-semibold">
          {m.lab_tl_chart_title({}, o)}
        </figcaption>
        <svg
          viewBox="0 0 300 150"
          className="mt-2 w-full max-w-md"
          role="img"
          aria-label={m.lab_tl_chart_summary(
            { ball: speedText(p.bv, locale) },
            o,
          )}
        >
          <line
            x1={30}
            y1={cy(1)}
            x2={290}
            y2={cy(1)}
            className="stroke-amber-500"
            strokeDasharray="4 3"
          />
          <text
            x={292}
            y={cy(1) - 3}
            textAnchor="end"
            fontSize={9}
            className="fill-current"
          >
            {m.lab_tl_chart_c({}, o)}
          </text>
          <polyline
            points={pts
              .filter((q) => q.newton <= 2)
              .map((q) => `${cx(q.tv)},${cy(q.newton)}`)
              .join(" ")}
            className="stroke-slate-400"
            strokeWidth={2}
            fill="none"
            strokeDasharray="5 3"
            data-testid="tl-chart-newton"
          />
          <polyline
            points={pts.map((q) => `${cx(q.tv)},${cy(q.real)}`).join(" ")}
            className="stroke-indigo-600"
            strokeWidth={2.5}
            fill="none"
            data-testid="tl-chart-real"
          />
          <circle
            cx={cx(p.tv)}
            cy={cy(r.ball)}
            r={4}
            className="fill-rose-500"
            data-testid="tl-chart-point"
          />
          <line
            x1={30}
            y1={130}
            x2={290}
            y2={130}
            className="stroke-slate-500"
          />
          <line x1={30} y1={20} x2={30} y2={130} className="stroke-slate-500" />
          <text
            x={160}
            y={146}
            textAnchor="middle"
            fontSize={9}
            className="fill-current"
          >
            {m.lab_tl_chart_x({}, o)}
          </text>
          <text x={36} y={cy(2) + 10} fontSize={9} className="fill-slate-500">
            {m.lab_tl_chart_newton({}, o)}
          </text>
          <text
            x={240}
            y={cy(r.ball) + 14}
            fontSize={9}
            className="fill-indigo-600 dark:fill-indigo-300"
          >
            {m.lab_tl_chart_real({}, o)}
          </text>
        </svg>
      </figure>

      <div className="mt-6">
        <LabWhy
          simple={<p>{m.lab_tl_why_simple({}, o)}</p>}
          curious={
            <>
              <h3 className="font-semibold">
                {m.lab_tl_why_curious_heading({}, o)}
              </h3>
              <p>{m.lab_tl_why_curious({}, o)}</p>
            </>
          }
          mathIntro={m.lab_tl_math_intro({}, o)}
          steps={[
            {
              id: "newton",
              label: m.lab_tl_math_newton({}, o),
              tex: `w = u + v = ${tex(p.bv, locale)} + ${tex(p.tv, locale)} = ${tex(r.newtonBall, locale)}`,
            },
            {
              id: "relativity",
              label: m.lab_tl_math_relativity({}, o),
              tex: `w = \\frac{u + v}{1 + uv/c^2} = \\frac{${tex(p.bv, locale)} + ${tex(p.tv, locale)}}{1 + ${tex(p.bv, locale)} \\cdot ${tex(p.tv, locale)}} = ${tex(r.ball, locale)}`,
            },
            {
              id: "light",
              label: m.lab_tl_math_light({}, o),
              tex: `w = \\frac{1 + ${tex(p.tv, locale)}}{1 + ${tex(p.tv, locale)}} = 1 \\;\\Rightarrow\\; c`,
            },
          ]}
          locale={locale}
        />
      </div>
      <span hidden data-testid="tl-ball-view" data-beta={ballView} />
    </div>
  );
}

/** A fraction of c for KaTeX, in the page's number format ({,} keeps a decimal comma tight). */
function tex(beta: number, locale: Locale): string {
  const s = formatNumber(beta, locale, { maximumSignificantDigits: 4 });
  return s.replace(",", "{,}");
}
