import { useEffect, useMemo, useState } from "react";
import { decodeLab, encodeLab, type ParamSpec } from "./codec";
import type { FlowState } from "./flow";
import type { ClockControls } from "./useSimClock";

/** Quiet time before the URL is written, ms: Safari throws past ~100 replaceState calls in 30 s. */
const WRITE_MS = 150;

/**
 * A lab scene's URL state (SPEC lab-engine; hydration fix in SPEC lab-3a-launch). The island
 * first renders the defaults — exactly what the server rendered, so hydration matches — then
 * reads the shared link after mounting (like the scenarios), and only from then on writes the
 * scene back into the URL (`replaceState`, never a cookie), once a drag or slide pauses.
 */
export function useLabUrl<P extends Record<string, number>>(
  specs: Record<keyof P & string, ParamSpec>,
  frames: number,
  c: ClockControls,
) {
  const defaults = useMemo(() => decodeLab<P>("", specs, frames), []);
  const [flow, setFlow] = useState<FlowState>(defaults.flow);
  const [params, setParams] = useState<P>(defaults.params);
  const [frame, setFrame] = useState(defaults.frame);
  const [from, setFrom] = useState(defaults.frame);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const s = decodeLab<P>(location.search, specs, frames);
    setFlow(s.flow);
    setParams(s.params);
    setFrame(s.frame);
    setFrom(s.frame);
    c.setRate(s.rate);
    if (s.t !== null) c.seek(s.t);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const q = encodeLab<P>(
      {
        flow,
        frame,
        rate: c.clock.rate,
        t: c.clock.playing ? null : c.clock.t,
        params,
      },
      specs,
    );
    const id = setTimeout(
      () =>
        history.replaceState(null, "", location.pathname + q + location.hash),
      WRITE_MS,
    );
    return () => clearTimeout(id);
  }, [
    ready,
    flow,
    frame,
    params,
    c.clock.rate,
    c.clock.playing,
    c.clock.playing ? 0 : c.clock.t,
  ]);

  return {
    flow,
    setFlow,
    params,
    setParams,
    frame,
    setFrame,
    from,
    setFrom,
    ready,
  };
}
