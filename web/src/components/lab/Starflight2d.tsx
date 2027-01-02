import { useEffect, useRef, useState } from "react";
import { GLOWS } from "../../lab/starflight/light";
import {
  type Catalogue,
  drawStars,
  type View,
} from "../../lab/starflight/scene";
import { rgbCss } from "../../scenarios/effects/spectrum";

const COLORS = GLOWS.map((g) => rgbCss(g.rgb));

/** The star field without WebGL: one still per view, from the formulas of scene.ts. */
export default function Starflight2d({
  cat,
  view,
  count,
}: {
  cat: Catalogue;
  view: View;
  count: number;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [side, setSide] = useState(0);
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const watch = new ResizeObserver(() => setSide(el.clientWidth));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx || side === 0) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    // Drawn at its real size: scaled by the page, the dots would be dimmer than in WebGL.
    const pixels = Math.round(side * ratio);
    if (el.width !== pixels) el.width = el.height = pixels;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, side, side);
    drawStars(cat, view, count, (x, y, size, alpha, color) => {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = COLORS[color]!;
      ctx.beginPath();
      ctx.arc(
        ((1 + x) * side) / 2,
        ((1 - y) * side) / 2,
        size / 2,
        0,
        2 * Math.PI,
      );
      ctx.fill();
    });
  }, [cat, view, count, side]);
  return <canvas ref={canvas} className="h-full w-full" aria-hidden />;
}
