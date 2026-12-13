import { useEffect, useMemo, useRef } from "react";
import { formatNumber, formatPercent } from "../../lib/format";
import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import { CONE_DEG, fisheye, sky, skyView } from "../../scenarios/effects/sky";
import AberrationExplain from "./AberrationExplain";

const SIZE = 300;
const R = SIZE / 2 - 6;
const STARS = sky();
const SPACE = "#050816";
const INVISIBLE = "rgba(148, 163, 184, 0.6)";
/** Slow roll around the direction of travel: every star keeps its angle from straight ahead. */
const ROLL_RAD_PER_S = 0.05;

/**
 * "Stars": a fisheye of the forward half of the sky. Positions and tints come from one model
 * (skyView) that also feeds the readout. A rAF loop rolls the sky slowly; it runs only with motion
 * allowed, while the canvas is on screen and the page visible. Reduced motion draws one frame.
 */
export default function StarfieldView({
  gap,
  speed,
  locale,
}: {
  gap: number;
  speed: string;
  locale: Locale;
}) {
  const o = { locale };
  const view = useMemo(() => skyView(STARS, gap), [gap]);
  const rest = useMemo(() => skyView(STARS, 1).inCone, []);
  const canvas = useRef<HTMLCanvasElement>(null);
  const roll = useRef(0);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const dpr = window.devicePixelRatio || 1;
    if (el.width !== SIZE * dpr) {
      el.width = SIZE * dpr;
      el.height = SIZE * dpr;
    }
    // Precompute per speed: fisheye radius and color bucket of every star in front.
    const buckets = new Map<
      string | null,
      { rho: number; phi: number; size: number }[]
    >();
    STARS.forEach((s, i) => {
      const rho = fisheye(view.seen[i]!, R);
      if (rho === null) return;
      const key = view.color[i] ?? null;
      let list = buckets.get(key);
      if (!list) buckets.set(key, (list = []));
      list.push({ rho, phi: s.phi, size: s.size });
    });
    let frames = 0;
    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = SPACE;
      ctx.fillRect(0, 0, SIZE, SIZE);
      const c = SIZE / 2;
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = "rgba(148, 163, 184, 0.45)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(c, c, (R * CONE_DEG) / 90, 0, 2 * Math.PI);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(c, c, R, 0, 2 * Math.PI);
      ctx.stroke();
      const turn = roll.current;
      for (const [color, list] of buckets) {
        if (color) ctx.fillStyle = color;
        else ctx.strokeStyle = INVISIBLE;
        for (const s of list) {
          const x = c + s.rho * Math.cos(s.phi + turn);
          const y = c + s.rho * Math.sin(s.phi + turn);
          if (color)
            ctx.fillRect(x - s.size / 2, y - s.size / 2, s.size, s.size);
          else
            ctx.strokeRect(
              x - s.size / 2,
              y - s.size / 2,
              s.size + 0.5,
              s.size + 0.5,
            );
        }
      }
      frames += 1;
      el.dataset["frames"] = String(frames);
    };

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let raf = 0;
    let last = 0;
    let onScreen = false;
    const tick = (now: number) => {
      if (last)
        roll.current =
          (roll.current + ((now - last) / 1000) * ROLL_RAD_PER_S) %
          (2 * Math.PI);
      last = now;
      draw();
      raf = requestAnimationFrame(tick);
    };
    const sync = () => {
      const run = !reduce && onScreen && document.visibilityState === "visible";
      if (run && !raf) {
        last = 0;
        raf = requestAnimationFrame(tick);
      } else if (!run && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      el.dataset["running"] = String(run);
    };
    draw();
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry?.isIntersecting ?? false;
      sync();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [view]);

  const readout = m.aberration_readout(
    {
      count: formatNumber(view.inCone, locale),
      total: formatNumber(view.total, locale),
      percent: formatPercent(view.inCone / view.total, locale, 0),
    },
    o,
  );

  return (
    <div
      className="space-y-3"
      data-testid="aberration"
      data-in-cone={view.inCone}
      data-total={view.total}
    >
      <p className="text-sm" data-testid="aberration-caption">
        {m.aberration_caption({}, o)}
      </p>
      <canvas
        ref={canvas}
        width={SIZE}
        height={SIZE}
        className="mx-auto block aspect-square w-full max-w-[20rem] rounded-full"
        role="img"
        aria-label={m.aberration_view_label({ readout }, o)}
        data-testid="aberration-view"
      />
      <p className="font-semibold" data-testid="aberration-readout">
        {readout}
      </p>
      <p className="text-sm">{m.aberration_note({}, o)}</p>
      <AberrationExplain
        count={view.inCone}
        total={view.total}
        rest={rest}
        gap={gap}
        speed={speed}
        locale={locale}
      />
    </div>
  );
}
