import { useId, useRef } from "react";
import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import { type Body, schwarzschildRadius } from "../../physics";
import { rampCss, rampPosition } from "../../scenarios/fabric/color";
import { crossSection, deficitAt } from "../../scenarios/fabric/view";

const GRADIENT_STOPS = 41;

/**
 * 2D fallback (no WebGL, reduced motion, or while the 3D chunk loads): a side view of the same well,
 * stroked with the clock-rate colors, with the object, the horizon and the probe. Tap or drag to probe.
 */
export default function FabricCrossSection({
  body,
  extent,
  exaggeration,
  range,
  probe,
  onProbe,
  objectLabel,
  locale,
}: {
  body: Body;
  extent: number;
  exaggeration: number;
  range: { min: number; max: number };
  probe: number;
  onProbe: (fraction: number) => void;
  objectLabel: string;
  locale: Locale;
}) {
  const o = { locale };
  const gradientId = useId();
  const svgRef = useRef<SVGSVGElement>(null);
  const pts = crossSection(body, extent, exaggeration);
  const toSvg = ([x, y]: [number, number]) => `${x.toFixed(4)},${(-y).toFixed(4)}`;
  const path = `M${pts.map(toSvg).join("L")}`;
  const depthAtFraction = (f: number): number => {
    const i = Math.round(((f + 1) / 2) * (pts.length - 1));
    return -(pts[Math.min(pts.length - 1, Math.max(0, i))]?.[1] ?? 0);
  };
  const radius = body.radius ?? null;
  const inner = radius === null ? schwarzschildRadius(body.mass) / extent : radius / extent;
  const interior = radius === null ? [] : pts.filter(([x]) => Math.abs(x) <= inner);
  const probeY = depthAtFraction(probe);

  function probeFromEvent(e: React.PointerEvent<SVGSVGElement>) {
    const svg = svgRef.current;
    const ctm = svg?.getScreenCTM();
    if (!svg || !ctm) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
    onProbe(Math.min(1, Math.abs(p.x)));
  }

  return (
    <svg
      ref={svgRef}
      viewBox="-1.05 -0.15 2.1 1.3"
      role="img"
      aria-label={m.fabric_section_label({ object: objectLabel }, o)}
      className="w-full touch-none select-none"
      data-testid="cross-section"
      data-depth={depthAtFraction(0).toFixed(6)}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        probeFromEvent(e);
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) probeFromEvent(e);
      }}
    >
      <defs>
        <linearGradient id={gradientId} gradientUnits="userSpaceOnUse" x1="-1" y1="0" x2="1" y2="0">
          {Array.from({ length: GRADIENT_STOPS }, (_, i) => {
            const x = -1 + (2 * i) / (GRADIENT_STOPS - 1);
            const t = rampPosition(Math.log10(deficitAt(Math.abs(x) * extent, body)), range.min, range.max);
            return <stop key={i} offset={i / (GRADIENT_STOPS - 1)} stopColor={rampCss(t)} />;
          })}
        </linearGradient>
      </defs>
      {interior.length > 1 && (
        <path
          d={`M${interior.map(toSvg).join("L")}L${inner.toFixed(4)},1.1L${(-inner).toFixed(4)},1.1Z`}
          className="fill-slate-400/40 dark:fill-slate-500/40"
          data-testid="section-object"
        />
      )}
      {radius === null && (
        <g data-testid="horizon">
          <rect
            x={-inner}
            y={depthAtFraction(inner)}
            width={2 * inner}
            height={1.15 - depthAtFraction(inner)}
            className="fill-black"
          />
          <line x1={-inner} x2={inner} y1={depthAtFraction(inner)} y2={depthAtFraction(inner)} strokeWidth="0.012" className="stroke-red-500" />
          <text x="0" y={Math.min(1.1, depthAtFraction(inner) + 0.14)} textAnchor="middle" fontSize="0.06" className="fill-white">
            {m.fabric_horizon({}, o)}
          </text>
        </g>
      )}
      <path d={path} fill="none" stroke={`url(#${gradientId})`} strokeWidth="0.02" strokeLinejoin="round" />
      <line x1={probe} x2={probe} y1="-0.12" y2={probeY} strokeWidth="0.006" strokeDasharray="0.02 0.02" className="stroke-current" />
      <circle cx={probe} cy={probeY} r="0.03" className="fill-accent stroke-white dark:fill-indigo-300" strokeWidth="0.008" data-testid="section-probe" />
    </svg>
  );
}
