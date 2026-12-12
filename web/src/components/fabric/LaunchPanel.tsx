import { Slider, ToggleGroup } from "radix-ui";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import { type Body, schwarzschildRadius } from "../../physics";
import { formatDuration } from "../../scenarios/space-trip/duration";
import { formatAngle, formatDistance, formatFactor, formatMultiple } from "../../scenarios/fabric/labels";
import {
  DEFAULT_LAUNCH,
  type Launch,
  type LaunchKind,
  MAX_SPEED,
  MIN_SPEED,
  type Point,
  distanceFromPosition,
  lightPath,
  marblePath,
} from "../../scenarios/fabric/launch";

const STEPS = 200;
const SPEED_STEP = 0.05;
const DRAW_MS = 1500;
const item = "flex-1 rounded-md px-3 py-1.5 text-sm font-medium data-[state=on]:bg-accent data-[state=on]:text-white";
const thumb = "block size-7 rounded-full border-2 border-accent bg-white shadow outline-offset-2";

const toPath = (pts: readonly Point[]): string =>
  pts.length === 0 ? "" : `M${pts.map(([x, y]) => `${x.toFixed(4)},${(-y).toFixed(4)}`).join("L")}`;

/**
 * Light and orbits (SPEC fabric-light-orbits): launch a light ray or a marble past the object and
 * see it bend or orbit in a top view. Every number from scenarios/fabric/launch (→ web/src/physics).
 */
export default function LaunchPanel({
  body,
  extent,
  launch,
  onChange,
  objectLabel,
  locale,
}: {
  body: Body;
  extent: number;
  launch: Launch | null;
  onChange: (l: Launch) => void;
  objectLabel: string;
  locale: Locale;
}) {
  const o = { locale };
  const headingId = useId();
  const value = launch ?? DEFAULT_LAUNCH;
  const d = distanceFromPosition(value.d, body, extent, value.kind);
  const light = useMemo(() => lightPath(body, d, extent), [body, d, extent]);
  const marble = useMemo(() => marblePath(body, d, value.f, extent), [body, d, value.f, extent]);
  const path = value.kind === "light" ? light.points : marble.points;
  const set = (patch: Partial<Launch>) => onChange({ ...value, ...patch });

  // Launch draws the path over DRAW_MS; reduced motion (or any later change) shows it whole.
  const pathRef = useRef<SVGPathElement>(null);
  const frame = useRef(0);
  const [run, setRun] = useState(0);
  const [drawing, setDrawing] = useState(false);
  // Screen readers hear the outcome once per Launch, not at every slider step.
  const [announced, setAnnounced] = useState("");
  const stop = () => {
    cancelAnimationFrame(frame.current);
    const el = pathRef.current;
    if (el) {
      el.style.strokeDasharray = "";
      el.style.strokeDashoffset = "";
    }
  };
  useEffect(() => {
    if (run === 0) return;
    const el = pathRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDrawing(false);
      return;
    }
    const length = el.getTotalLength();
    el.style.strokeDasharray = `${length}`;
    el.style.strokeDashoffset = `${length}`;
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / DRAW_MS);
      el.style.strokeDashoffset = `${length * (1 - t)}`;
      if (t < 1) frame.current = requestAnimationFrame(step);
      else {
        stop();
        setDrawing(false);
      }
    };
    frame.current = requestAnimationFrame(step);
    return stop;
  }, [run]);
  // Any change of the inputs ends a running animation: the new path is drawn whole.
  useEffect(() => {
    stop();
    setDrawing(false);
  }, [value.kind, value.d, value.f, body]);

  const rs = schwarzschildRadius(body.mass) / extent;
  const radius = body.radius ?? null;
  const start = path[0];
  const kinds: LaunchKind[] = ["light", "marble"];

  let outcome: { text: string; id: string }[];
  if (value.kind === "light") {
    if (light.outcome === "pass" && light.deflection !== null) {
      outcome = [
        { text: m.fabric_launch_bends({ angle: formatAngle(light.deflection, locale) }, o), id: "launch-angle" },
        {
          text:
            light.factorExp === 0
              ? m.fabric_launch_drawn_true({}, o)
              : m.fabric_launch_drawn({ factor: formatFactor(light.factorExp, locale) }, o),
          id: "launch-factor",
        },
      ];
      if (light.caveat) outcome.push({ text: m.fabric_launch_light_caveat({}, o), id: "launch-caveat" });
    } else {
      outcome = [
        {
          text: light.outcome === "captured" ? m.fabric_launch_captured_light({}, o) : m.fabric_launch_hits({}, o),
          id: "launch-outcome",
        },
      ];
    }
  } else {
    const text =
      marble.outcome === "orbit"
        ? m.fabric_launch_orbit({ period: formatDuration(marble.periodS ?? 0, locale) }, o)
        : marble.outcome === "escape"
          ? m.fabric_launch_escape({}, o)
          : marble.outcome === "hits"
            ? marble.exact
              ? m.fabric_launch_hits_exact({}, o)
              : m.fabric_launch_hits({}, o)
            : m.fabric_launch_captured_marble({}, o);
    outcome = [{ text, id: "launch-outcome" }];
    // A fall decided by relativity is not a Newtonian path: no Newton note, no orbit caveat.
    if (!marble.exact) outcome.push({ text: m.fabric_launch_marble_note({}, o), id: "launch-note" });
    if (marble.caveat) outcome.push({ text: m.fabric_launch_marble_caveat({}, o), id: "launch-caveat" });
  }

  const distanceText = formatDistance(d, locale);
  return (
    <section
      aria-labelledby={headingId}
      className="space-y-4 rounded-lg border border-slate-300 p-4"
      data-testid="launch"
      data-kind={value.kind}
      data-outcome={value.kind === "light" ? light.outcome : marble.outcome}
    >
      <h2 id={headingId} className="text-lg font-semibold">
        {m.fabric_launch_heading({}, o)}
      </h2>
      <ToggleGroup.Root
        type="single"
        value={value.kind}
        onValueChange={(k) => {
          if (k === "light" || k === "marble") set({ kind: k });
        }}
        className="flex gap-1 rounded-lg border border-slate-300 p-1"
        aria-label={m.fabric_launch_kind({}, o)}
      >
        {kinds.map((k) => (
          <ToggleGroup.Item key={k} value={k} className={item} data-testid={`launch-${k}`}>
            {k === "light" ? m.fabric_launch_light({}, o) : m.fabric_launch_marble({}, o)}
          </ToggleGroup.Item>
        ))}
      </ToggleGroup.Root>
      <div className="space-y-1">
        <p className="text-sm tabular-nums" data-testid="launch-distance">
          {value.kind === "light"
            ? m.fabric_launch_distance_light_readout({ distance: distanceText }, o)
            : m.fabric_launch_distance_marble_readout({ distance: distanceText }, o)}
        </p>
        <Slider.Root
          min={0}
          max={STEPS}
          step={1}
          value={[Math.round(value.d * STEPS)]}
          onValueChange={([p]) => {
            if (p !== undefined) set({ d: p / STEPS });
          }}
          className="relative flex h-8 touch-none select-none items-center"
        >
          <Slider.Track className="relative h-2 grow rounded-full bg-slate-300">
            <Slider.Range className="absolute h-full rounded-full bg-accent" />
          </Slider.Track>
          <Slider.Thumb
            aria-label={
              value.kind === "light" ? m.fabric_launch_distance_light({}, o) : m.fabric_launch_distance_marble({}, o)
            }
            aria-valuetext={distanceText}
            className={thumb}
            data-testid="launch-distance-thumb"
          />
        </Slider.Root>
      </div>
      {value.kind === "marble" && (
        <div className="space-y-1">
          <p className="text-sm tabular-nums" data-testid="launch-speed">
            {m.fabric_launch_speed_readout(
              { value: m.fabric_launch_speed_value({ factor: formatMultiple(value.f, locale) }, o) },
              o,
            )}
          </p>
          <Slider.Root
            min={MIN_SPEED}
            max={MAX_SPEED}
            step={SPEED_STEP}
            value={[value.f]}
            onValueChange={([f]) => {
              if (f !== undefined) set({ f: Math.round(f * 100) / 100 });
            }}
            className="relative flex h-8 touch-none select-none items-center"
          >
            <Slider.Track className="relative h-2 grow rounded-full bg-slate-300">
              <Slider.Range className="absolute h-full rounded-full bg-accent" />
            </Slider.Track>
            <Slider.Thumb
              aria-label={m.fabric_launch_speed({}, o)}
              aria-valuetext={m.fabric_launch_speed_value({ factor: formatMultiple(value.f, locale) }, o)}
              className={thumb}
              data-testid="launch-speed-thumb"
            />
          </Slider.Root>
        </div>
      )}
      <button
        type="button"
        className="rounded-lg bg-accent px-4 py-2 font-semibold text-white"
        data-testid="launch-go"
        onClick={() => {
          if (launch === null) onChange({ ...value });
          // Mark the draw as running in the same commit that mounts the path (no stale data-complete).
          if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) setDrawing(true);
          // Cleared first, so launching again with the same outcome is announced again.
          const text = outcome.map((line) => line.text).join(" ");
          setAnnounced("");
          requestAnimationFrame(() => setAnnounced(text));
          setRun((r) => r + 1);
        }}
      >
        {m.fabric_launch_go({}, o)}
      </button>
      {launch !== null && (
        <>
          <svg
            viewBox="-1.35 -1.35 2.7 2.7"
            role="img"
            aria-label={m.fabric_launch_view_label({ object: objectLabel }, o)}
            className="mx-auto aspect-square w-full max-w-sm"
            data-testid="launch-view"
            data-complete={!drawing}
            data-points={path.length}
          >
            <rect x="-1.35" y="-1.35" width="2.7" height="2.7" className="fill-slate-100 dark:fill-slate-800" />
            {radius === null ? (
              <g data-testid="launch-horizon">
                <circle r={rs} className="fill-black" />
                <circle r={rs} fill="none" strokeWidth="0.012" className="stroke-red-500" />
              </g>
            ) : (
              <circle r={radius / extent} className="fill-amber-400 dark:fill-amber-500" data-testid="launch-object" />
            )}
            <path
              ref={pathRef}
              d={toPath(path)}
              fill="none"
              strokeWidth="0.014"
              strokeLinejoin="round"
              strokeLinecap="round"
              className={
                value.kind === "light"
                  ? "stroke-amber-600 dark:stroke-yellow-300"
                  : "stroke-accent dark:stroke-indigo-300"
              }
              data-testid="launch-path"
            />
            {start && <circle cx={start[0]} cy={-start[1]} r="0.025" className="fill-accent dark:fill-indigo-300" />}
          </svg>
          <ul className="space-y-1">
            {outcome.map((line) => (
              <li key={line.id} data-testid={line.id}>
                {line.text}
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="sr-only" aria-live="polite" data-testid="launch-announce">
        {announced}
      </p>
    </section>
  );
}
