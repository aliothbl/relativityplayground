import { useEffect, useMemo, useRef, useState } from "react";
import { decodeLab, encodeLab } from "../../lab/engine/codec";
import { exploreUnlocked, type FlowState } from "../../lab/engine/flow";
import { blend, positionInFrame } from "../../lab/engine/frames";
import {
  prefersReducedMotion,
  useSimClock,
} from "../../lab/engine/useSimClock";
import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import { lorentzFactor, SPEED_OF_LIGHT } from "../../physics";
import FrameSwitch from "./FrameSwitch";
import LabControls from "./LabControls";
import LabWhy from "./LabWhy";
import PredictReveal from "./PredictReveal";
import { Person, Platform, Radar, Train } from "./primitives";
import { formatNumber } from "../../lib/format";

/**
 * Trail-page demo of the lab engine (SPEC lab-engine): a train at half light speed passes a
 * platform. The platform frame is the scene's ground frame; the train view comes from the
 * Lorentz transformation of the same worldlines, and the switch blends the two.
 */
const BETA = 0.5;
const V = BETA * SPEED_OF_LIGHT;
const TRAIN_LENGTH = 200; // m, rest length
const PLATFORM = [-150, 150] as const; // m, rest frame of the platform
const SCALE = 1e-6; // one second of animation = one microsecond of physics
const DURATION = 4; // s of animation
const VIEW = 330; // m half-width of the view
const SWITCH_MS = 600;
const CORRECT = 0;
const SPECS = {};

const gamma = lorentzFactor({ beta: BETA });
// Platform frame, physical time centred on the crossing: at t = 0 the train's centre passes the
// platform's centre and the two frames' origins coincide, so in the train frame the train's
// centre stays at x' = 0 and the platform slides back at −v (contracted by gamma).
const trainCentre = (t: number) => V * t;

/** Train and platform ends in frame `f` (0 platform, 1 train) at animation time `tau`. */
function view(f: number, tau: number) {
  const t = (tau - DURATION / 2) * SCALE;
  const half = TRAIN_LENGTH / gamma / 2;
  const span: [number, number] = [-DURATION * SCALE, DURATION * SCALE];
  const at = (wl: (s: number) => number) =>
    f === 0 ? wl(t) : positionInFrame(wl, t, BETA, span);
  return {
    train: [
      at((s) => trainCentre(s) - half),
      at((s) => trainCentre(s) + half),
    ] as const,
    platform: [at(() => PLATFORM[0]), at(() => PLATFORM[1])] as const,
  };
}

export default function LabDemo({ locale }: { locale: Locale }) {
  const o = { locale };
  const initial = useMemo(
    () =>
      decodeLab(
        typeof location === "undefined" ? "" : location.search,
        SPECS,
        2,
      ),
    [],
  );
  const [flow, setFlow] = useState<FlowState>(initial.flow);
  const [frame, setFrame] = useState(initial.frame);
  const [from, setFrom] = useState(initial.frame);
  const [k, setK] = useState(1);
  const c = useSimClock(DURATION, {
    rate: initial.rate,
    t: initial.t ?? 0,
    loop: true,
  });
  const raf = useRef(0);

  // Keep the URL in step with the scene (shareable link, no cookie).
  useEffect(() => {
    const q = encodeLab(
      {
        flow,
        frame,
        rate: c.clock.rate,
        t: c.clock.playing ? null : c.clock.t,
        params: {},
      },
      SPECS,
    );
    history.replaceState(null, "", location.pathname + q + location.hash);
  }, [
    flow,
    frame,
    c.clock.rate,
    c.clock.playing,
    c.clock.playing ? 0 : c.clock.t,
  ]);

  function switchTo(next: number) {
    if (next === frame) return;
    setFrom(frame);
    setFrame(next);
    cancelAnimationFrame(raf.current);
    if (prefersReducedMotion()) return setK(1);
    const start = performance.now();
    const animate = (now: number) => {
      const p = Math.min((now - start) / SWITCH_MS, 1);
      setK(p);
      if (p < 1) raf.current = requestAnimationFrame(animate);
    };
    setK(0);
    raf.current = requestAnimationFrame(animate);
  }

  function onFlow(next: FlowState) {
    setFlow(next);
    // The reveal shows the answer: the train's point of view, playing.
    if (next.step === "reveal" && flow.step !== "reveal") {
      switchTo(1);
      c.play();
    }
  }

  const a = view(from, c.clock.t);
  const b = view(frame, c.clock.t);
  const mix = (p: readonly [number, number], q: readonly [number, number]) =>
    [blend(p[0], q[0], k), blend(p[1], q[1], k)] as const;
  const train = mix(a.train, b.train);
  const platform = mix(a.platform, b.platform);
  const frames = [m.lab_frame_platform({}, o), m.lab_frame_train({}, o)];
  const description =
    frame === 0
      ? m.lab_demo_description_platform({}, o)
      : m.lab_demo_description_train({}, o);

  return (
    <div data-testid="lab-demo" data-frame={frame}>
      <PredictReveal
        flow={flow}
        onFlow={onFlow}
        question={m.lab_demo_question({}, o)}
        options={[
          m.lab_demo_option_back({}, o),
          m.lab_demo_option_forward({}, o),
          m.lab_demo_option_still({}, o),
        ]}
        correct={CORRECT}
        mistake={m.lab_demo_mistake({}, o)}
        locale={locale}
      />
      <figure className="mt-4">
        <svg
          viewBox={`${-VIEW} -60 ${2 * VIEW} 100`}
          className="w-full rounded-lg bg-slate-50 dark:bg-slate-900"
          role="img"
          aria-label={description}
          data-testid="lab-scene"
        >
          <Platform x0={platform[0]} x1={platform[1]} />
          <Radar x={platform[1] - 20} />
          <Person
            x={(platform[0] + platform[1]) / 2}
            testId="lab-person-platform"
          />
          <Train x0={train[0]} x1={train[1]} />
          <Person
            x={(train[0] + train[1]) / 2}
            y={10}
            testId="lab-person-train"
          />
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
        frames={frames}
        value={frame}
        onChange={switchTo}
        disabled={!exploreUnlocked(flow)}
      />
      <LabControls c={c} locale={locale} />
      <div className="mt-4">
        <LabWhy
          simple={<p>{m.lab_demo_why_simple({}, o)}</p>}
          curious={<p>{m.lab_demo_why_curious({}, o)}</p>}
          mathIntro={m.lab_demo_math_intro({}, o)}
          steps={[
            {
              id: "gamma",
              label: m.lab_demo_math_gamma({}, o),
              tex: `\\gamma = \\frac{1}{\\sqrt{1 - ${formatNumber(BETA, locale)}^2}} = ${formatNumber(gamma, locale, { maximumFractionDigits: 4 })}`,
            },
            {
              id: "transform",
              label: m.lab_demo_math_transform({}, o),
              tex: "x' = \\gamma\\,(x - v t)",
            },
            {
              id: "platform",
              label: m.lab_demo_math_platform({}, o),
              tex: `x = 0 \\;\\Rightarrow\\; x' = -\\gamma v t`,
            },
          ]}
          locale={locale}
        />
      </div>
    </div>
  );
}
