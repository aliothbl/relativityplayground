import { useState } from "react";
import { exploreUnlocked, type FlowState } from "../../lab/engine/flow";
import { blend } from "../../lab/engine/frames";
import { useLabUrl } from "../../lab/engine/useLabUrl";
import {
  prefersReducedMotion,
  useSimClock,
} from "../../lab/engine/useSimClock";
import {
  DURATION,
  FRAMES,
  LENGTH_STOPS,
  MAX_BETA,
  type Params,
  positions,
  PREDICTION,
  readings,
  SPECS,
  TRAIN_STOPS,
  VIEW,
} from "../../lab/simultaneity/scene";
import { simultaneityOffset } from "../../physics";
import { formatNumber } from "../../lib/format";
import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import FrameSwitch from "./FrameSwitch";
import LabControls from "./LabControls";
import LabWhy from "./LabWhy";
import PredictReveal from "./PredictReveal";
import { Bolt, Person, Photon, Platform, Train } from "./primitives";
import { speedText, tex } from "./speedText";

const SWITCH_MS = 600;
/** Test ids of the "who has seen which flash" cells and the timeline rows. */
const SEEN_IDS = {
  platformFront: "sim-platform-front",
  platformBack: "sim-platform-back",
  trainFront: "sim-train-front",
  trainBack: "sim-train-back",
} as const;
const ROWS = ["platform", "train"] as const;
const TRAIN: keyof Params = "tv";
const LENGTH: keyof Params = "len";
/** Scene layout (y down, m). */
const TRACK = 21;
const PLATFORM_Y = 72;
/** How long a bolt stays drawn after its strike, as a share of the run. */
const BOLT_SHARE = 0.08;
/** The longest offset the sliders allow: the timeline's full scale. */
const MAX_OFFSET = simultaneityOffset(SPECS.len.max, { beta: MAX_BETA });
const stopBtn =
  "min-h-11 rounded-full border border-slate-300 px-3 text-sm data-[on=true]:border-accent data-[on=true]:bg-accent data-[on=true]:text-white disabled:opacity-50 dark:border-slate-600";

/** Lab module 3 (SPEC lab-simultaneity): two strikes, a train and a platform. */
export default function Simultaneity({ locale }: { locale: Locale }) {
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
  // Until the reveal the scene is the question's: the spec's train at 50%.
  const p: Params = unlocked ? params : { ...params, tv: PREDICTION.trainBeta };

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
  const mixN = (u: number | null, v: number | null) =>
    v === null ? null : u === null ? v : mix(u, v);
  const train = [mix(a.train[0], b.train[0]), mix(a.train[1], b.train[1])];
  const trainPerson = mix(a.trainPerson, b.trainPerson);
  const platformPerson = mix(a.platformPerson, b.platformPerson);
  const marks = [mixN(a.marks[0], b.marks[0]), mixN(a.marks[1], b.marks[1])];
  const lights = [
    mixN(a.lights[0], b.lights[0]),
    mixN(a.lights[1], b.lights[1]),
  ];
  const posts = b.posts.map((x, i) => mix(a.posts[i] ?? x, x));
  const revealed = flow.step === "reveal" || unlocked;
  const offset = formatNumber(r.offset * 1e6, locale, {
    maximumSignificantDigits: 3,
  });
  const micro = m.lab_microseconds({ value: offset }, o);
  const description =
    frame === 0
      ? m.lab_sim_description_platform({ train: speedText(p.tv, locale) }, o)
      : m.lab_sim_description_train(
          { train: speedText(p.tv, locale), value: micro },
          o,
        );
  // A bolt shows for a moment after its strike, where it struck (its scorch mark).
  const before = positions(p, frame, c.clock.t - BOLT_SHARE * DURATION);
  const bolts = [
    b.struck.back && !before.struck.back ? (marks[0] ?? null) : null,
    b.struck.front && !before.struck.front ? (marks[1] ?? null) : null,
  ];

  const pct = (x: number) =>
    formatNumber(x, locale, { style: "percent", maximumFractionDigits: 0 });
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
          data-testid={`sim-${key}-stop-${s.id}`}
        >
          {s.label}
        </button>
      ))}
    </div>
  );
  const seen = (yes: boolean, id: string) => (
    <td data-testid={id} data-seen={yes}>
      {yes ? m.lab_sim_seen({}, o) : m.lab_sim_not_yet({}, o)}
    </td>
  );
  const shift = (MAX_OFFSET > 0 ? r.offset / MAX_OFFSET : 0) * 110;
  const front = m.lab_sim_front({}, o);
  const back = m.lab_sim_back({}, o);
  const us = "\\,\\mu\\text{s}";
  const metres = "\\text{ m}";
  const half = (r.offset / 2) * 1e6;

  return (
    <div
      data-testid="simultaneity"
      data-loaded={ready}
      data-frame={frame}
      data-step={flow.step}
    >
      <PredictReveal
        flow={flow}
        onFlow={onFlow}
        question={m.lab_sim_question({}, o)}
        options={[
          m.lab_sim_option_platform({}, o),
          m.lab_sim_option_train({}, o),
          m.lab_sim_option_both({}, o),
        ]}
        correct={PREDICTION.correct}
        mistake={m.lab_sim_mistake({}, o)}
        locale={locale}
      />

      <figure className="mt-4">
        <svg
          viewBox={`${-VIEW} -98 ${2 * VIEW} 190`}
          className="w-full rounded-lg bg-slate-50 dark:bg-slate-900"
          role="img"
          aria-label={description}
          data-testid="lab-scene"
        >
          <line
            x1={-VIEW}
            y1={TRACK}
            x2={VIEW}
            y2={TRACK}
            className="stroke-slate-400"
            strokeWidth={2}
          />
          <Platform x0={-VIEW - 50} x1={VIEW + 50} y={PLATFORM_Y} />
          {posts.map((x, i) =>
            Math.abs(x) > VIEW ? null : (
              <line
                key={i}
                x1={x}
                y1={PLATFORM_Y}
                x2={x}
                y2={PLATFORM_Y + 10}
                className="stroke-slate-500"
              />
            ),
          )}
          {marks.map((x, i) =>
            x === null ? null : (
              <ellipse
                key={i}
                cx={x}
                cy={TRACK}
                rx={7}
                ry={3}
                className="fill-slate-800 dark:fill-slate-200"
                data-testid={`sim-mark-${i === 0 ? "back" : "front"}`}
              />
            ),
          )}
          <Train
            x0={train[0] ?? 0}
            x1={train[1] ?? 0}
            top={-34}
            windows={false}
          />
          <Person x={trainPerson} y={10} testId="lab-person-train" />
          <Person
            x={platformPerson}
            y={PLATFORM_Y}
            testId="lab-person-platform"
          />
          {bolts.map((x, i) =>
            x === null ? null : (
              <Bolt
                key={i}
                x={x}
                y={-34}
                testId={`sim-bolt-${i === 0 ? "back" : "front"}`}
              />
            ),
          )}
          {lights.map((x, i) =>
            x === null ? null : (
              <g
                key={i}
                data-testid={`sim-light-${i === 0 ? "back" : "front"}`}
                data-x={x.toFixed(2)}
              >
                <line
                  x1={x}
                  y1={-60}
                  x2={x}
                  y2={PLATFORM_Y + 4}
                  className="stroke-amber-400"
                  strokeWidth={2}
                  strokeDasharray="4 3"
                />
                <Photon x={x} y={-12} />
              </g>
            ),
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

      {revealed && (
        <>
          <table className="mt-4 w-full text-sm" data-testid="sim-seen">
            <caption className="text-left font-semibold">
              {m.lab_sim_seen_heading({}, o)}
            </caption>
            <thead>
              <tr>
                <th scope="col" className="text-left">
                  {m.lab_sim_person({}, o)}
                </th>
                <th scope="col" className="text-left">
                  {m.lab_sim_front_flash({}, o)}
                </th>
                <th scope="col" className="text-left">
                  {m.lab_sim_back_flash({}, o)}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row" className="text-left font-normal">
                  {m.lab_sim_person_platform({}, o)}
                </th>
                {seen(b.seen.platform.front, SEEN_IDS.platformFront)}
                {seen(b.seen.platform.back, SEEN_IDS.platformBack)}
              </tr>
              <tr>
                <th scope="row" className="text-left font-normal">
                  {m.lab_sim_person_train({}, o)}
                </th>
                {seen(b.seen.train.front, SEEN_IDS.trainFront)}
                {seen(b.seen.train.back, SEEN_IDS.trainBack)}
              </tr>
            </tbody>
          </table>

          <figure className="mt-6" data-testid="sim-timeline">
            <figcaption className="font-semibold">
              {m.lab_sim_timeline_title({}, o)}
            </figcaption>
            <svg
              viewBox="0 0 300 110"
              className="mt-2 w-full max-w-md"
              role="img"
              aria-label={m.lab_sim_timeline_summary({ value: micro }, o)}
              fontSize={10}
            >
              {[
                {
                  y: 30,
                  label: m.lab_sim_row_platform({}, o),
                  dt: 0,
                  note: m.lab_sim_together({}, o),
                  id: ROWS[0],
                },
                {
                  y: 85,
                  label: m.lab_sim_row_train({}, o),
                  dt: shift,
                  note: m.lab_sim_front_first({ value: micro }, o),
                  id: ROWS[1],
                },
              ].map((row) => (
                <g key={row.id} data-testid={`sim-row-${row.id}`}>
                  <text x={0} y={row.y - 16} className="fill-current">
                    {row.label}
                  </text>
                  <text
                    x={300}
                    y={row.y - 16}
                    textAnchor="end"
                    className="fill-current font-semibold"
                    data-testid={`sim-dt-${row.id}`}
                  >
                    {row.note}
                  </text>
                  <line
                    x1={10}
                    y1={row.y}
                    x2={290}
                    y2={row.y}
                    className="stroke-slate-400"
                  />
                  <circle
                    cx={150 - row.dt / 2}
                    cy={row.y}
                    r={5}
                    className="fill-amber-500"
                  />
                  <text
                    x={150 - row.dt / 2}
                    y={row.y - 7}
                    textAnchor={row.dt > 0 ? "end" : "middle"}
                    className="fill-current"
                  >
                    {front}
                  </text>
                  <circle
                    cx={150 + row.dt / 2}
                    cy={row.y}
                    r={5}
                    className="fill-sky-500"
                  />
                  <text
                    x={150 + row.dt / 2}
                    y={row.y + 15}
                    textAnchor={row.dt > 0 ? "start" : "middle"}
                    className="fill-current"
                  >
                    {back}
                  </text>
                </g>
              ))}
            </svg>
          </figure>
        </>
      )}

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
          {m.lab_sim_train_speed({}, o)}:{" "}
          <span data-testid="sim-tv-value">{speedText(params.tv, locale)}</span>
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
          aria-label={m.lab_sim_train_speed({}, o)}
          aria-valuetext={speedText(params.tv, locale)}
          className="mt-2 w-full accent-indigo-600"
          data-testid="sim-tv"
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
          {m.lab_sim_train_length({}, o)}:{" "}
          <span data-testid="sim-len-value">{meters(params.len)}</span>
        </legend>
        <input
          type="range"
          min={SPECS.len.min}
          max={SPECS.len.max}
          step={10}
          value={params.len}
          onChange={(e) =>
            setParams({ ...params, [LENGTH]: Number(e.target.value) })
          }
          aria-label={m.lab_sim_train_length({}, o)}
          aria-valuetext={meters(params.len)}
          className="mt-2 w-full accent-indigo-600"
          data-testid="sim-len"
        />
        {stops(
          LENGTH,
          LENGTH_STOPS.map((d) => ({
            id: String(d),
            value: d,
            label: meters(d),
          })),
        )}
      </fieldset>

      <div className="mt-6">
        <LabWhy
          simple={<p>{m.lab_sim_why_simple({}, o)}</p>}
          curious={
            <>
              <h3 className="font-semibold">
                {m.lab_sim_why_curious_heading({}, o)}
              </h3>
              <p>{m.lab_sim_why_curious({}, o)}</p>
            </>
          }
          mathIntro={m.lab_sim_math_intro({}, o)}
          steps={[
            {
              id: "lorentz",
              label: m.lab_sim_math_lorentz({}, o),
              tex: `t' = \\gamma\\left(t - \\frac{v\\,x}{c^2}\\right), \\quad \\gamma = ${tex(r.gamma, locale)}, \\quad L = \\frac{L_0}{\\gamma} = ${tex(r.platformLength, locale)}${metres}`,
            },
            {
              id: "events",
              label: m.lab_sim_math_events({}, o),
              tex: `t'_{\\text{${front}}} = \\gamma\\left(0 - \\frac{v\\,L/2}{c^2}\\right) = -${tex(half, locale)}${us}, \\quad t'_{\\text{${back}}} = +${tex(half, locale)}${us}`,
            },
            {
              id: "offset",
              label: m.lab_sim_math_offset({}, o),
              tex: `\\Delta t' = \\frac{\\gamma\\,v\\,L}{c^2} = \\frac{v\\,L_0}{c^2} = \\frac{${tex(p.tv, locale)} \\times ${tex(p.len, locale)}${metres}}{c} = ${tex(r.offset * 1e6, locale, 3)}${us}`,
            },
          ]}
          locale={locale}
        />
      </div>
    </div>
  );
}
