import {
  type PointerEvent as ReactPointerEvent,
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
  addEvent,
  ages,
  axes,
  cone,
  diagramSet,
  DURATION,
  type Event,
  eventName,
  FRAMES,
  hyperbolas,
  interval,
  MAX_EVENTS,
  moveEvent,
  nowLine,
  observed,
  PAIR,
  type Params,
  PLOT,
  PREDICTION,
  PRESETS,
  presetOf,
  type Projection,
  projection,
  readings,
  relation,
  removeEvent,
  type Scene,
  scene,
  selected,
  SPECS,
  VIEW,
} from "../../lab/minkowski/scene";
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
const CLIP = "mk-plot";
const CLIP_URL = `url(#${CLIP})`;
const YEAR = "year";
/** Axis names as physics writes them, the same in every language. */
const AXES = { you: ["t", "x"], other: ["t′", "x′"] } as const;
const CROSS = "×";
const YOU_LINE = "stroke-sky-600 dark:stroke-sky-400";
const OTHER_LINE = "stroke-rose-600 dark:stroke-rose-400";
const YOU_TEXT = "fill-sky-700 dark:fill-sky-300";
const OTHER_TEXT = "fill-rose-700 dark:fill-rose-300";
const HALO = "stroke-white dark:stroke-slate-950";
const pill =
  "min-h-11 rounded-full border border-slate-300 px-3 text-sm data-[on=true]:border-accent data-[on=true]:bg-accent data-[on=true]:text-white disabled:opacity-50 dark:border-slate-600";
const square =
  "min-h-11 min-w-11 rounded-lg border border-slate-300 px-2 font-semibold data-[on=true]:border-accent data-[on=true]:bg-accent data-[on=true]:text-white disabled:opacity-50 dark:border-slate-600";

const px = (n: number) => n.toFixed(1);
const points = (v: Projection, es: readonly Event[]) =>
  es.map((e) => v.px(e).map(px).join()).join(" ");
const path = (v: Projection, es: readonly Event[]) =>
  `M${es.map((e) => v.px(e).map(px).join()).join("L")}`;

interface Drag {
  slot: number;
  /** The view is held still while dragging, so the point stays under the finger. */
  view: Projection;
  /** From the pointer to the event, px. */
  grab: readonly [number, number];
}

/** Lab module 5 (SPEC lab-minkowski): a spacetime diagram to play with, read by two observers. */
export default function Minkowski({ locale }: { locale: Locale }) {
  const o = { locale };
  const [k, setK] = useState(1);
  const [drag, setDrag] = useState<Drag | null>(null);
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
  const p = unlocked ? params : PREDICTION.params;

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

  const q = blend(from, frame, k);
  const fitted = useMemo(() => projection(p, q), [p, q]);
  const view = drag?.view ?? fitted;
  const r = useMemo(() => readings(p), [p]);
  const s = scene(p, c.clock.t);
  const sel = selected(p);
  const apex = r.events[sel - 1];
  const set = diagramSet(p);
  const trip = ages(p);

  const n2 = (x: number) =>
    formatNumber(x, locale, { maximumFractionDigits: 2 });
  const time = (t: number) =>
    set.unit === YEAR
      ? formatDuration(yearsToSeconds(t), locale)
      : m.lab_microseconds({ value: n2(t) }, o);
  const moving = (b: number) =>
    b === 0
      ? m.lab_mk_speed_rest({}, o)
      : (b > 0 ? m.lab_mk_speed_right : m.lab_mk_speed_left)(
          { speed: speedText(Math.abs(b), locale) },
          o,
        );
  const orderText = (groups: readonly number[][]) => {
    const list = new Intl.ListFormat(locale);
    const names = groups.map((g) =>
      g.length === 1
        ? eventName(g[0] as number)
        : m.lab_mk_together({ list: list.format(g.map(eventName)) }, o),
    );
    if (names.length === 0) return m.lab_mk_no_events({}, o);
    return names.reduce((first, next) => m.lab_mk_then({ first, next }, o));
  };
  const yours = orderText(r.yourOrder);
  const theirs = orderText(r.theirOrder);
  const [gapX, gapT] = PAIR[1];
  const gap = {
    distance: m.distance_ly({ value: formatNumber(gapX, locale) }, o),
    time: formatDuration(yearsToSeconds(gapT), locale),
  };
  const speed = moving(p.ob);
  const description = !revealed
    ? m.lab_mk_description_question(gap, o)
    : frame === 1
      ? m.lab_mk_description_other({ speed, yours, theirs }, o)
      : p.ob === 0
        ? m.lab_mk_description_rest({ yours }, o)
        : m.lab_mk_description_you({ speed, yours, theirs }, o);

  const presetText = {
    swap: [m.lab_mk_preset_swap({}, o), m.lab_mk_note_swap({}, o)],
    cause: [m.lab_mk_preset_cause({}, o), m.lab_mk_note_cause({}, o)],
    strikes: [m.lab_mk_preset_strikes({}, o), m.lab_mk_note_strikes({}, o)],
    trip: [m.lab_mk_preset_trip({}, o), m.lab_mk_note_trip({}, o)],
  } as const;
  const active = presetOf(p);

  const relationText = (to: Event, i: number) => {
    const rel = relation(apex as Event, to);
    const name = eventName(sel);
    const other = eventName(i + 1);
    switch (rel.kind) {
      case "future":
        return m.lab_mk_relation_future(
          { name, other, time: time(rel.proper) },
          o,
        );
      case "past":
        return m.lab_mk_relation_past(
          { name, other, time: time(rel.proper) },
          o,
        );
      case "light":
        return m.lab_mk_relation_light({ name, other }, o);
      case "same":
        return m.lab_mk_relation_same({ name, other }, o);
      case "elsewhere":
        return rel.together === 0
          ? m.lab_mk_relation_elsewhere_now({ other }, o)
          : m.lab_mk_relation_elsewhere(
              { other, speed: moving(rel.together) },
              o,
            );
    }
  };

  const legend = [
    ["bg-sky-600 dark:bg-sky-400", m.lab_mk_legend_you({}, o)],
    ["bg-rose-600 dark:bg-rose-400", m.lab_mk_legend_other({}, o)],
    ...(sel > 0
      ? [
          [
            "bg-amber-500",
            m.lab_mk_legend_light({ name: eventName(sel) }, o),
          ] as const,
        ]
      : []),
    ...(p.hy
      ? [["bg-emerald-600", m.lab_mk_legend_hyperbolas({}, o)] as const]
      : []),
  ] as const;

  // The math rows follow A → B (the question's pair if the diagram has fewer than two events).
  const [a, b] = [r.events[0] ?? PAIR[0], r.events[1] ?? PAIR[1]];
  const [a1, b1] = [observed(a, p.ob), observed(b, p.ob)];
  const t2 = (x: number) => (x < 0 ? `(${tex(x, locale)})` : tex(x, locale));
  const [dx, dt] = [b[0] - a[0], b[1] - a[1]];
  const [dx1, dt1] = [b1[0] - a1[0], b1[1] - a1[1]];
  const row = (first: number, second: number, result: number) =>
    `${tex(r.gamma, locale)}\\,[${tex(first, locale)} - ${t2(p.ob)} \\times ${t2(second)}] = ${tex(result, locale)}`;

  return (
    <div
      data-testid="minkowski"
      data-loaded={ready}
      data-frame={frame}
      data-step={flow.step}
    >
      <PredictReveal
        flow={flow}
        onFlow={onFlow}
        question={m.lab_mk_question(gap, o)}
        options={[
          m.lab_mk_option_yes({}, o),
          m.lab_mk_option_no({}, o),
          m.lab_mk_option_faster({}, o),
        ]}
        correct={PREDICTION.correct}
        mistake={m.lab_mk_mistake({}, o)}
        locale={locale}
      />

      <figure className="mx-auto mt-4 max-w-md">
        <Diagram
          p={p}
          s={s}
          view={view}
          list={r.events}
          sel={sel}
          revealed={revealed}
          editable={unlocked}
          label={description}
          locale={locale}
          onGrab={(slot, grab) => {
            c.pause();
            setParams((x) => ({ ...x, sel: slot }));
            setDrag({ slot, view, grab });
          }}
          onDrag={([x, y]) =>
            drag &&
            setParams((now) =>
              moveEvent(
                now,
                drag.slot,
                drag.view.at(x + drag.grab[0], y + drag.grab[1]),
              ),
            )
          }
          onDrop={() => setDrag(null)}
          onAdd={([x, y]) => setParams((now) => addEvent(now, view.at(x, y)))}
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

      <fieldset className="mt-4" disabled={!unlocked}>
        <legend className="font-medium">
          {m.lab_mk_speed({}, o)}:{" "}
          <span data-testid="mk-ob-value">{moving(params.ob)}</span>
        </legend>
        <input
          type="range"
          min={(SPECS.ob.min * 100).toFixed(0)}
          max={(SPECS.ob.max * 100).toFixed(0)}
          step={1}
          value={Math.round(params.ob * 100)}
          onChange={(e) =>
            setParams({ ...params, ob: Number(e.target.value) / 100 })
          }
          aria-label={m.lab_mk_speed({}, o)}
          aria-valuetext={moving(params.ob)}
          className="mt-2 w-full accent-indigo-600"
          data-testid="mk-ob"
        />
      </fieldset>

      <FrameSwitch
        label={m.lab_frame_label({}, o)}
        frames={[m.lab_mk_frame_you({}, o), m.lab_mk_frame_other({}, o)]}
        value={frame}
        onChange={switchTo}
        disabled={!unlocked}
      />
      <LabControls c={c} locale={locale} />

      {revealed && (
        <section className="mt-4 text-sm">
          <h2 className="font-semibold">{m.lab_mk_order_heading({}, o)}</h2>
          <dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
            <dt>{m.lab_mk_frame_you({}, o)}</dt>
            <dd data-testid="mk-order-you">{yours}</dd>
            <dt>{m.lab_mk_frame_other({}, o)}</dt>
            <dd data-testid="mk-order-other">{theirs}</dd>
          </dl>
        </section>
      )}

      <fieldset className="mt-4" disabled={!unlocked}>
        <legend className="font-medium">{m.lab_mk_presets({}, o)}</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {PRESETS.map((x) => (
            <button
              key={x.id}
              type="button"
              className={pill}
              data-on={unlocked && active === x.id}
              aria-pressed={unlocked && active === x.id}
              onClick={() => {
                c.restart();
                setParams({ ...x.params, hy: params.hy });
              }}
              data-testid={`mk-preset-${x.id}`}
            >
              {presetText[x.id][0]}
            </button>
          ))}
        </div>
        {unlocked &&
          PRESETS.filter((x) => x.id === active).map((x) => (
            <p key={x.id} className="mt-2 text-sm" data-testid="mk-note">
              {presetText[x.id][1]}
            </p>
          ))}
        {trip && (
          <p className="mt-2 text-sm" data-testid="mk-ages">
            {m.lab_mk_ages(
              { earth: time(trip.earth), traveler: time(trip.traveler) },
              o,
            )}
          </p>
        )}
        <label className="mt-2 flex min-h-11 items-center gap-2">
          <input
            type="checkbox"
            className="size-5 accent-indigo-600"
            checked={params.hy === 1}
            onChange={(e) =>
              setParams({ ...params, hy: e.target.checked ? 1 : 0 })
            }
            data-testid="mk-hy"
          />
          {m.lab_mk_show_hyperbolas({}, o)}
        </label>
        {unlocked && p.hy === 1 && (
          <p className="text-sm" data-testid="mk-hy-hint">
            {m.lab_mk_hyperbolas_hint({ gamma: n2(r.gamma) }, o)}
          </p>
        )}
      </fieldset>

      {unlocked && (
        <section className="mt-6" aria-labelledby="mk-events-heading">
          <h2 id="mk-events-heading" className="font-semibold">
            {m.lab_mk_events_heading({}, o)}
          </h2>
          <p className="mt-1 text-sm">{m.lab_mk_events_hint({}, o)}</p>
          <p className="mt-1 text-sm" data-testid="mk-units">
            {set.unit === YEAR
              ? m.lab_mk_units_year({}, o)
              : m.lab_mk_units_microsecond({}, o)}
          </p>
          <ul className="mt-3 space-y-3" data-testid="mk-events">
            {r.events.map((e, i) => {
              const slot = i + 1;
              const name = eventName(slot);
              const [ox, ot] = r.other[i] as Event;
              return (
                <li key={slot} data-testid={`mk-event-${slot}`}>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      className={square}
                      data-on={sel === slot}
                      aria-pressed={sel === slot}
                      aria-label={m.lab_mk_event_cone({ name }, o)}
                      onClick={() =>
                        setParams({ ...params, sel: sel === slot ? 0 : slot })
                      }
                      data-testid={`mk-select-${slot}`}
                    >
                      {name}
                    </button>
                    {([0, 1] as const).map((axis) => (
                      <NumberField
                        key={axis}
                        symbol={AXES.you[1 - axis] as string}
                        label={(axis === 0
                          ? m.lab_mk_event_x
                          : m.lab_mk_event_t)({ name }, o)}
                        value={e[axis]}
                        min={set.center[axis] - set.half}
                        max={set.center[axis] + set.half}
                        step={set.snap}
                        onChange={(value) =>
                          setParams((now) =>
                            moveEvent(
                              now,
                              slot,
                              axis === 0 ? [value, e[1]] : [e[0], value],
                            ),
                          )
                        }
                        testId={`mk-${axis === 0 ? "x" : "t"}-${slot}`}
                      />
                    ))}
                    <button
                      type="button"
                      className={square}
                      aria-label={m.lab_mk_remove({ name }, o)}
                      onClick={() => setParams(removeEvent(params, slot))}
                      data-testid={`mk-remove-${slot}`}
                    >
                      {CROSS}
                    </button>
                  </div>
                  <p
                    className="mt-1 text-sm text-rose-700 tabular-nums dark:text-rose-300"
                    data-testid={`mk-other-${slot}`}
                  >
                    {m.lab_mk_event_other({ x: n2(ox), t: n2(ot) }, o)}
                  </p>
                </li>
              );
            })}
          </ul>
          <button
            type="button"
            className={`${pill} mt-3`}
            disabled={r.events.length >= MAX_EVENTS}
            onClick={() => setParams(addEvent(params))}
            data-testid="mk-add"
          >
            {m.lab_mk_add({}, o)}
          </button>
          {r.events.length >= MAX_EVENTS && (
            <p className="mt-1 text-sm" role="status">
              {m.lab_mk_full({ max: MAX_EVENTS }, o)}
            </p>
          )}
        </section>
      )}

      {revealed && apex && r.events.length > 1 && (
        <section className="mt-6 text-sm">
          <h2 className="font-semibold">
            {m.lab_mk_relations_heading({ name: eventName(sel) }, o)}
          </h2>
          <ul className="mt-1 space-y-2" data-testid="mk-relations">
            {r.events.map(
              (e, i) =>
                i + 1 !== sel && (
                  <li
                    key={i}
                    data-testid={`mk-relation-${i + 1}`}
                    data-kind={relation(apex, e).kind}
                  >
                    {relationText(e, i)}
                  </li>
                ),
            )}
          </ul>
        </section>
      )}

      <div className="mt-6">
        <LabWhy
          simple={<p>{m.lab_mk_why_simple({}, o)}</p>}
          curious={
            <>
              <section className="space-y-2">
                <h3 className="font-semibold">
                  {m.lab_mk_why_cause_heading({}, o)}
                </h3>
                <p>{m.lab_mk_why_cause({}, o)}</p>
              </section>
              <section className="space-y-2">
                <h3 className="font-semibold">
                  {m.lab_mk_why_elsewhere_heading({}, o)}
                </h3>
                <p>{m.lab_mk_why_elsewhere({}, o)}</p>
              </section>
            </>
          }
          mathIntro={m.lab_mk_math_intro({}, o)}
          steps={[
            {
              id: "lorentz",
              label: m.lab_mk_math_lorentz({}, o),
              tex: "\\begin{aligned} t' &= \\gamma\\,(t - v\\,x) \\\\ x' &= \\gamma\\,(x - v\\,t) \\end{aligned}",
            },
            {
              id: "time",
              label: m.lab_mk_math_time({}, o),
              tex: `\\Delta t' = ${row(dt, dx, dt1)}`,
            },
            {
              id: "distance",
              label: m.lab_mk_math_distance({}, o),
              tex: `\\Delta x' = ${row(dx, dt, dx1)}`,
            },
            {
              id: "interval",
              label: m.lab_mk_math_interval({}, o),
              tex: `\\begin{aligned} \\Delta t^2 - \\Delta x^2 &= ${tex(interval(a, b), locale)} \\\\ \\Delta t'^2 - \\Delta x'^2 &= ${tex(interval(a1, b1), locale)} \\end{aligned}`,
            },
          ]}
          locale={locale}
        />
      </div>
    </div>
  );
}

/** A number box that lets you type freely and reports every valid value (the keyboard's way to drag). */
function NumberField({
  symbol,
  label,
  value,
  min,
  max,
  step,
  onChange,
  testId,
}: {
  symbol: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  testId: string;
}) {
  const shown = String(Number(value.toFixed(3)));
  const [text, setText] = useState(shown);
  const [editing, setEditing] = useState(false);
  useEffect(() => {
    if (!editing) setText(shown);
  }, [shown, editing]);
  return (
    <label className="flex min-w-0 flex-1 items-center gap-1 text-sm">
      <span aria-hidden="true">{symbol}</span>
      <input
        type="number"
        inputMode="decimal"
        className="min-h-11 w-full min-w-0 rounded border border-slate-300 bg-transparent px-2 tabular-nums dark:border-slate-600"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={editing ? text : shown}
        onFocus={() => {
          setText(shown);
          setEditing(true);
        }}
        onBlur={() => setEditing(false)}
        onChange={(e) => {
          setText(e.target.value);
          const typed = e.target.valueAsNumber;
          if (Number.isFinite(typed)) onChange(typed);
        }}
        data-testid={testId}
      />
    </label>
  );
}

type Point = [number, number];

/** Where the ray from → to leaves the plot, a little inside it (to name an axis). */
function edgePoint(from: Point, to: Point): Point {
  const inset = 11;
  const d: Point = [to[0] - from[0], to[1] - from[1]];
  const room = ([0, 1] as const).map((i) => {
    const lo = (i === 0 ? PLOT.x : PLOT.y) + inset;
    const hi = lo + (i === 0 ? PLOT.w : PLOT.h) - 2 * inset;
    return d[i] === 0 ? Infinity : ((d[i] > 0 ? hi : lo) - from[i]) / d[i];
  });
  const s = Math.min(...room);
  return [from[0] + s * d[0], from[1] + s * d[1]];
}

/** The diagram itself. Dragging and tapping are pointer shortcuts for the event list below it. */
function Diagram({
  p,
  s,
  view,
  list,
  sel,
  revealed,
  editable,
  label,
  locale,
  onGrab,
  onDrag,
  onDrop,
  onAdd,
}: {
  p: Params;
  s: Scene;
  view: Projection;
  list: readonly Event[];
  sel: number;
  revealed: boolean;
  editable: boolean;
  label: string;
  locale: Locale;
  onGrab: (slot: number, grab: Point) => void;
  onDrag: (to: Point) => void;
  onDrop: () => void;
  onAdd: (at: Point) => void;
}) {
  const o = { locale };
  const set = diagramSet(p);
  // Everything that only changes with the view, not with the clock.
  const fixed = useMemo(() => {
    const observers = [
      { id: "you", b: 0, line: YOU_LINE, text: YOU_TEXT, names: AXES.you },
      {
        id: "other",
        b: p.ob,
        line: OTHER_LINE,
        text: OTHER_TEXT,
        names: AXES.other,
      },
    ] as const;
    const origin = view.px([0, 0]);
    return observers.map((x) => {
      const a = axes(view, x.b, set.tick);
      const dots = [...a.timeTicks, ...a.spaceTicks]
        .map((e) => view.px(e))
        .filter(
          ([cx, cy]) =>
            cx > PLOT.x &&
            cx < PLOT.x + PLOT.w &&
            cy > PLOT.y &&
            cy < PLOT.y + PLOT.h,
        );
      return {
        ...x,
        d: path(view, a.time) + path(view, a.space),
        ticks: dots.map((e) => `M${e.map(px).join()}h0`).join(""),
        ends: [
          edgePoint(origin, view.px(a.time[1])),
          edgePoint(origin, view.px(a.space[1])),
        ],
      };
    });
  }, [view, p.ob, set.tick]);
  const curves = useMemo(
    () =>
      revealed && p.hy === 1
        ? hyperbolas(view, set.tick)
            .map((x) => path(view, x))
            .join("")
        : "",
    [view, revealed, p.hy, set.tick],
  );

  const pointer = (
    e: ReactPointerEvent<SVGElement> | React.MouseEvent<SVGElement>,
  ): Point => {
    const svg = e.currentTarget.ownerSVGElement ?? e.currentTarget;
    const box = svg.getBoundingClientRect();
    const scale = VIEW.width / box.width;
    return [(e.clientX - box.left) * scale, (e.clientY - box.top) * scale];
  };

  const apex = revealed ? list[sel - 1] : undefined;
  const light = apex && cone(view, apex);
  const observers = revealed ? fixed : fixed.slice(0, 1);
  const nows = [s.now, s.now].map((now, i) =>
    path(view, nowLine(view, i === 0 ? 0 : p.ob, now)),
  );
  // The twins of module 4: Earth's straight line and the traveler's bent one.
  const [a, b, c] = list;
  const twins = set.id === "trip" && a && b && c;
  const spots = apex && regionLabels(view.px(apex), list.map(view.px));
  const regionTexts: (readonly [string, Point])[] = [];
  if (spots) {
    if (spots.future) regionTexts.push([m.lab_mk_future({}, o), spots.future]);
    if (spots.past) regionTexts.push([m.lab_mk_past({}, o), spots.past]);
    if (spots.elsewhere)
      regionTexts.push([m.lab_mk_elsewhere({}, o), spots.elsewhere]);
  }

  return (
    <svg
      viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
      className="w-full rounded-lg bg-slate-50 select-none dark:bg-slate-900"
      role="img"
      aria-label={label}
      data-testid="lab-scene"
      data-half={view.half.toFixed(2)}
      fontSize={11}
    >
      <defs>
        <clipPath id={CLIP}>
          <rect x={PLOT.x} y={PLOT.y} width={PLOT.w} height={PLOT.h} />
        </clipPath>
      </defs>
      <rect
        x={PLOT.x}
        y={PLOT.y}
        width={PLOT.w}
        height={PLOT.h}
        className="fill-white stroke-slate-300 dark:fill-slate-950 dark:stroke-slate-600"
        onClick={editable ? (e) => onAdd(pointer(e)) : undefined}
        data-testid="mk-plot"
      />
      <g clipPath={CLIP_URL} fill="none" pointerEvents="none">
        {light && (
          <>
            <polygon
              points={points(view, light.future)}
              className="fill-amber-400/20 stroke-amber-500"
              data-testid="mk-future"
            />
            <polygon
              points={points(view, light.past)}
              className="fill-amber-400/10 stroke-amber-500"
              strokeDasharray="4 3"
              data-testid="mk-past"
            />
          </>
        )}
        {curves && (
          <path
            d={curves}
            className="stroke-emerald-600 dark:stroke-emerald-400"
            data-testid="mk-hyperbolas"
          />
        )}
        {twins && (
          <>
            <path
              d={path(view, [a, c])}
              className="stroke-slate-500"
              strokeWidth={5}
              strokeOpacity={0.5}
              data-testid="mk-earth-line"
            />
            <path
              d={path(view, [a, b, c])}
              className="stroke-accent dark:stroke-indigo-300"
              strokeWidth={3}
              strokeLinejoin="round"
              data-testid="mk-traveler-line"
            />
          </>
        )}
        {observers.map((x) => (
          <g key={x.id} className={x.line}>
            <path d={x.d} strokeWidth={1.5} data-testid={`mk-axes-${x.id}`} />
            <path d={x.ticks} strokeWidth={5} strokeLinecap="round" />
          </g>
        ))}
        {revealed &&
          observers.map((x, i) => (
            <path
              key={x.id}
              d={nows[i]}
              className={x.line}
              strokeWidth={2}
              strokeDasharray="7 4"
              data-testid={`mk-now-${x.id}`}
              data-now={s.now.toFixed(2)}
            />
          ))}
      </g>
      <g
        pointerEvents="none"
        paintOrder="stroke"
        strokeWidth={3}
        textAnchor="middle"
      >
        {regionTexts.map(([text, at]) => (
          <text
            key={text}
            x={at[0]}
            y={at[1]}
            className={`fill-amber-800 dark:fill-amber-200 ${HALO}`}
          >
            {text}
          </text>
        ))}
        {observers.map((x) =>
          x.ends.map(([ex, ey], i) => (
            <text
              key={x.names[i]}
              x={Math.min(ex + (i === 0 ? 10 : 0), PLOT.x + PLOT.w - 9)}
              y={ey + (i === 0 ? 4 : -7)}
              fontSize={13}
              fontStyle="italic"
              className={`${x.text} ${HALO} font-semibold`}
            >
              {x.names[i]}
            </text>
          )),
        )}
      </g>
      {list.map((e, i) => {
        const slot = i + 1;
        const [x, y] = view.px(e);
        return (
          <g
            key={slot}
            className={editable ? "cursor-grab touch-none" : ""}
            onPointerDown={
              editable
                ? (ev) => {
                    ev.currentTarget.setPointerCapture(ev.pointerId);
                    const [cx, cy] = pointer(ev);
                    onGrab(slot, [x - cx, y - cy]);
                  }
                : undefined
            }
            onPointerMove={(ev) =>
              ev.currentTarget.hasPointerCapture(ev.pointerId) &&
              onDrag(pointer(ev))
            }
            onPointerUp={onDrop}
            onPointerCancel={onDrop}
            data-testid={`mk-point-${slot}`}
            data-x={px(x)}
            data-y={px(y)}
          >
            <circle cx={x} cy={y} r={22} fill="transparent" />
            <circle
              cx={x}
              cy={y}
              r={7}
              className="fill-white stroke-slate-800 dark:fill-slate-950 dark:stroke-slate-100"
              strokeWidth={sel === slot && revealed ? 3 : 1.5}
            />
            {/* Left half: it has happened for you. Right half: for the other observer. */}
            {revealed && s.yours[i] && (
              <path
                d={`M${px(x)},${px(y - 6)}a6,6 0 0 0 0,12z`}
                className="fill-sky-600 dark:fill-sky-400"
                data-testid={`mk-done-you-${slot}`}
              />
            )}
            {revealed && s.theirs[i] && (
              <path
                d={`M${px(x)},${px(y - 6)}a6,6 0 0 1 0,12z`}
                className="fill-rose-600 dark:fill-rose-400"
                data-testid={`mk-done-other-${slot}`}
              />
            )}
            <text
              x={x + (x > PLOT.x + PLOT.w - 24 ? -15 : 15)}
              y={y + (y < PLOT.y + 18 ? 16 : -7)}
              textAnchor="middle"
              fontSize={14}
              className={`fill-slate-900 font-bold dark:fill-white ${HALO}`}
              strokeWidth={3}
              paintOrder="stroke"
            >
              {eventName(slot)}
            </text>
          </g>
        );
      })}
      <text x={PLOT.x} y={VIEW.height - 9} className="fill-current">
        {`↑ ${m.lab_tw_axis_time({}, o)}`}
      </text>
      <text
        x={PLOT.x + PLOT.w}
        y={VIEW.height - 9}
        textAnchor="end"
        className="fill-current"
      >
        {`${m.diagram_axis_distance({}, o)} →`}
      </text>
    </svg>
  );
}

/**
 * Where to write future / past / elsewhere around the cone's apex: the first spot inside the plot
 * that stays clear of the events (null when there is no room).
 */
function regionLabels([x, y]: Point, avoid: readonly Point[]) {
  const CLEAR = 40;
  const pick = (offsets: readonly Point[]): Point | null => {
    const spots = offsets
      .map(([dx, dy]): Point => [x + dx, y + dy])
      .filter(
        ([sx, sy]) =>
          sx > PLOT.x + 34 &&
          sx < PLOT.x + PLOT.w - 34 &&
          sy > PLOT.y + 14 &&
          sy < PLOT.y + PLOT.h - 5,
      );
    const room = ([sx, sy]: Point) =>
      Math.min(...avoid.map(([ex, ey]) => Math.hypot(ex - sx, ey - sy)));
    return spots.find((at) => room(at) > CLEAR) ?? spots[0] ?? null;
  };
  return {
    future: pick([
      [32, -74],
      [-32, -74],
      [32, -120],
      [-32, -120],
    ]),
    past: pick([
      [32, 78],
      [-32, 78],
      [32, 120],
      [-32, 120],
    ]),
    elsewhere: pick([
      [92, 18],
      [-92, 18],
      [92, -14],
      [-92, -14],
      [130, 40],
      [-130, 40],
    ]),
  };
}
