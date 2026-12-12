import { ToggleGroup } from "radix-ui";
import { useEffect, useMemo, useRef } from "react";
import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import {
  BAR,
  type Shift,
  dopplerView,
  windowStars,
} from "../../scenarios/effects/doppler";
import {
  VISIBLE_MAX_NM,
  VISIBLE_MIN_NM,
  rgbCss,
  wavelengthToRgb,
} from "../../scenarios/effects/spectrum";
import { type Look, isLook } from "../../scenarios/space-trip/state";
import DopplerExplain from "./DopplerExplain";
import { readout } from "./dopplerText";

const item =
  "rounded-full border border-slate-300 px-3 py-1.5 text-sm data-[state=on]:border-accent data-[state=on]:bg-accent data-[state=on]:text-white";
const W = 320;
const H = 160;
const STARS = windowStars();
const SPACE = "#050816";
/** Same shapes as the bar's markers (ahead above the bar, behind below), tying text to marker. */
const MARK_AHEAD = "\u25BC";
const MARK_BEHIND = "\u25B2";
const INVISIBLE = "rgba(148, 163, 184, 0.75)";

/** The visible part of the color bar, one strip per 2 nm (computed once). */
const STRIPS = Array.from(
  { length: (VISIBLE_MAX_NM - VISIBLE_MIN_NM) / 2 + 1 },
  (_, i) => {
    const nm = VISIBLE_MIN_NM + 2 * i;
    return { nm, color: rgbCss(wavelengthToRgb(nm)!) };
  },
);
const xOf = (nm: number) =>
  BAR.x0 + ((nm - BAR.fromNm) / (BAR.toNm - BAR.fromNm)) * BAR.width;

/** Stars in their shifted color; invisible light (outside 380–750 nm) as dashed outlines only. */
function drawWindow(canvas: HTMLCanvasElement, s: Shift): void {
  const dpr = window.devicePixelRatio || 1;
  if (canvas.width !== W * dpr) {
    canvas.width = W * dpr;
    canvas.height = H * dpr;
  }
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = SPACE;
  ctx.fillRect(0, 0, W, H);
  const color = s.rgb ? rgbCss(s.rgb) : null;
  const star = (x: number, y: number, r: number) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * Math.PI);
    if (color) {
      ctx.fillStyle = color;
      ctx.fill();
    } else {
      ctx.setLineDash([2, 2]);
      ctx.strokeStyle = INVISIBLE;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.setLineDash([]);
    }
  };
  for (const st of STARS) star(st.x * W, st.y * H, color ? st.r : st.r + 1.5);
  if (color) {
    const glow = ctx.createRadialGradient(W / 2, H / 2, 4, W / 2, H / 2, 30);
    glow.addColorStop(0, color);
    glow.addColorStop(1, "transparent");
    ctx.fillStyle = glow;
    ctx.fillRect(W / 2 - 30, H / 2 - 30, 60, 60);
  }
  star(W / 2, H / 2, 12);
}

/**
 * "Colors": the view out of the front or back window, plus a 300–900 nm color bar with where a
 * Sun-like star's brightest light lands ahead and behind. Canvas redraws only on state change.
 */
export default function DopplerVisual({
  gap,
  look,
  onLook,
  speed,
  locale,
}: {
  gap: number;
  look: Look;
  onLook: (look: Look) => void;
  speed: string;
  locale: Locale;
}) {
  const o = { locale };
  const view = useMemo(() => dopplerView(gap), [gap]);
  const shown = look === "fwd" ? view.ahead : view.behind;
  const canvas = useRef<HTMLCanvasElement>(null);
  const aheadText = readout(view.ahead, m.doppler_ahead({}, o), locale);
  const behindText = readout(view.behind, m.doppler_behind({}, o), locale);

  useEffect(() => {
    if (canvas.current) drawWindow(canvas.current, shown);
  }, [shown]);

  const marker = (s: Shift, ahead: boolean) => (
    <g
      className="motion-safe:transition-transform motion-safe:duration-200"
      style={{ transform: `translateX(${s.barX}px)` }}
      data-testid={ahead ? "doppler-marker-ahead" : "doppler-marker-behind"}
      data-x={s.barX}
      data-off={s.off}
    >
      <polygon
        points={ahead ? "-6,4 6,4 0,13" : "-6,49 6,49 0,40"}
        className="fill-ink stroke-paper dark:fill-paper dark:stroke-ink"
      />
    </g>
  );

  return (
    <div className="space-y-3" data-testid="doppler" data-look={look}>
      <p className="text-sm" data-testid="doppler-caption">
        {m.doppler_caption({}, o)}
      </p>
      <ToggleGroup.Root
        type="single"
        value={look}
        onValueChange={(v) => isLook(v) && onLook(v)}
        aria-label={m.doppler_look_label({}, o)}
        className="flex gap-2"
        data-testid="doppler-look"
      >
        <ToggleGroup.Item
          value="fwd"
          className={item}
          data-testid="doppler-look-fwd"
        >
          {m.doppler_look_fwd({}, o)}
        </ToggleGroup.Item>
        <ToggleGroup.Item
          value="back"
          className={item}
          data-testid="doppler-look-back"
        >
          {m.doppler_look_back({}, o)}
        </ToggleGroup.Item>
      </ToggleGroup.Root>
      <canvas
        ref={canvas}
        width={W}
        height={H}
        className="aspect-[2/1] w-full rounded-lg"
        role="img"
        aria-label={m.doppler_window_label(
          {
            direction:
              look === "fwd"
                ? m.doppler_look_fwd({}, o)
                : m.doppler_look_back({}, o),
            readout: look === "fwd" ? aheadText : behindText,
          },
          o,
        )}
        data-testid="doppler-window"
      />
      <ul className="space-y-1 text-sm font-medium">
        <li className="flex gap-2">
          <span aria-hidden="true">{MARK_AHEAD}</span>
          <span data-testid="doppler-ahead">{aheadText}</span>
        </li>
        <li className="flex gap-2">
          <span aria-hidden="true">{MARK_BEHIND}</span>
          <span data-testid="doppler-behind">{behindText}</span>
        </li>
      </ul>
      <svg
        viewBox="0 0 320 64"
        className="w-full"
        role="img"
        aria-label={m.doppler_bar_label(
          { ahead: aheadText, behind: behindText },
          o,
        )}
        data-testid="doppler-bar"
      >
        <defs>
          <pattern
            id="doppler-hatch"
            width="6"
            height="6"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="6"
              className="stroke-slate-400"
              strokeWidth="2"
            />
          </pattern>
        </defs>
        <rect
          x={xOf(BAR.fromNm)}
          y="16"
          width={xOf(VISIBLE_MIN_NM) - xOf(BAR.fromNm)}
          height="20"
          fill="url(#doppler-hatch)"
        />
        <rect
          x={xOf(VISIBLE_MAX_NM)}
          y="16"
          width={xOf(BAR.toNm) - xOf(VISIBLE_MAX_NM)}
          height="20"
          fill="url(#doppler-hatch)"
        />
        {STRIPS.map((s) => (
          <rect
            key={s.nm}
            x={xOf(s.nm)}
            y="16"
            width={xOf(s.nm + 2) - xOf(s.nm) + 0.3}
            height="20"
            fill={s.color}
          />
        ))}
        <text
          x={(xOf(BAR.fromNm) + xOf(VISIBLE_MIN_NM)) / 2}
          y="30"
          textAnchor="middle"
          className="fill-ink stroke-paper text-[10px] font-semibold dark:fill-paper dark:stroke-ink"
          strokeWidth="3"
          paintOrder="stroke"
        >
          {m.doppler_bar_uv({}, o)}
        </text>
        <text
          x={(xOf(VISIBLE_MAX_NM) + xOf(BAR.toNm)) / 2}
          y="30"
          textAnchor="middle"
          className="fill-ink stroke-paper text-[10px] font-semibold dark:fill-paper dark:stroke-ink"
          strokeWidth="3"
          paintOrder="stroke"
        >
          {m.doppler_bar_ir({}, o)}
        </text>
        <text
          x={xOf(VISIBLE_MIN_NM)}
          y="62"
          textAnchor="middle"
          className="fill-ink text-[9px] dark:fill-paper"
        >
          {m.doppler_nm({ value: "380" }, o)}
        </text>
        <text
          x={xOf(VISIBLE_MAX_NM)}
          y="62"
          textAnchor="middle"
          className="fill-ink text-[9px] dark:fill-paper"
        >
          {m.doppler_nm({ value: "750" }, o)}
        </text>
        {marker(view.ahead, true)}
        {marker(view.behind, false)}
      </svg>
      <p className="text-sm">{m.doppler_rest({}, o)}</p>
      <DopplerExplain
        ahead={view.ahead}
        behind={view.behind}
        gap={gap}
        speed={speed}
        locale={locale}
      />
    </div>
  );
}
