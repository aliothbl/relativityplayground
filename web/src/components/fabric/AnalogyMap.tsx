import { useRef, useState } from "react";
import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import { type AnalogyObject, buildSheet, moveObject } from "../../scenarios/fabric/analogy";

const CELLS = 32;

/** Shade for a depth 0 (flat, light) … 1 (deep, dark). */
function shade(d: number): string {
  const t = Math.min(1, Math.max(0, d));
  const mix = (a: number, b: number) => Math.round(a + (b - a) * t);
  return `rgb(${mix(203, 30)} ${mix(213, 41)} ${mix(225, 82)})`;
}

export const ballRadius = (weight: number): number => 0.045 + 0.02 * weight;

/**
 * 2D Analogy (no WebGL, reduced motion, or while the 3D chunk loads): the sheet seen from above,
 * shaded by depth, with the objects as balls you can drag.
 */
export default function AnalogyMap({
  objects,
  onChange,
  locale,
}: {
  objects: readonly AnalogyObject[];
  onChange: (objects: AnalogyObject[]) => void;
  locale: Locale;
}) {
  const o = { locale };
  const svgRef = useRef<SVGSVGElement>(null);
  const [dragging, setDragging] = useState<number | null>(null);
  // Each cell is shaded by the mean depth of its four corners on a CELLS-segment sheet.
  const sheet = buildSheet(objects, CELLS);
  const n = CELLS + 1;
  const cells: Array<{ x: number; y: number; d: number }> = [];
  let deepest = 0;
  for (let j = 0; j < CELLS; j++) {
    for (let i = 0; i < CELLS; i++) {
      const at = (a: number, b: number) => sheet.depth[b * n + a] ?? 0;
      const d = (at(i, j) + at(i + 1, j) + at(i, j + 1) + at(i + 1, j + 1)) / 4;
      cells.push({ x: -1 + (2 * i) / CELLS, y: -1 + (2 * j) / CELLS, d });
    }
  }
  for (const d of sheet.depth) if (d > deepest) deepest = d;
  // The map has only shading to show depth: stretch it so a lone light well is still visible.
  const shadeScale = 1 / Math.max(0.35, deepest);

  function toPlane(e: React.PointerEvent): [number, number] | null {
    const ctm = svgRef.current?.getScreenCTM();
    if (!ctm) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
    return [p.x, p.y];
  }

  return (
    <svg
      ref={svgRef}
      viewBox="-1 -1 2 2"
      role="img"
      aria-label={m.fabric_analogy_map_label({ count: String(objects.length) }, o)}
      className="aspect-square w-full touch-none select-none sm:mx-auto sm:w-3/4"
      data-testid="analogy-map"
      data-max-depth={deepest.toFixed(4)}
      onPointerMove={(e) => {
        if (dragging === null) return;
        const p = toPlane(e);
        if (p) onChange(moveObject(objects, dragging, p[0], p[1]));
      }}
      onPointerUp={() => setDragging(null)}
      onPointerCancel={() => setDragging(null)}
    >
      <g shapeRendering="crispEdges">
        {cells.map((c, k) => (
          <rect
            key={k}
            x={c.x}
            y={c.y}
            width={2 / CELLS + 0.002}
            height={2 / CELLS + 0.002}
            fill={shade(c.d * shadeScale)}
          />
        ))}
      </g>
      {objects.map((obj, i) => (
        <g
          key={i}
          data-testid={`analogy-object-${i}`}
          data-x={obj.x}
          data-y={obj.y}
          className="cursor-grab"
          onPointerDown={(e) => {
            svgRef.current?.setPointerCapture(e.pointerId);
            setDragging(i);
          }}
        >
          <circle
            cx={obj.x}
            cy={obj.y}
            r={ballRadius(obj.weight)}
            className="fill-accent stroke-white"
            strokeWidth="0.012"
          />
          <text
            x={obj.x}
            y={obj.y}
            dy="0.025"
            textAnchor="middle"
            fontSize="0.07"
            className="pointer-events-none fill-white font-bold"
          >
            {i + 1}
          </text>
        </g>
      ))}
    </svg>
  );
}
