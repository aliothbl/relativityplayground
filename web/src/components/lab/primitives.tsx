/**
 * Shared scene pieces in the lab's clean science-book style (docs/didactic-lab-spec.md): flat
 * shapes, thin lines, the site palette. Coordinates are scene metres (x right, y down).
 */

/** A platform from x0 to x1 with a post at each end; its surface is at y (default 20). */
export function Platform({
  x0,
  x1,
  y = 20,
}: {
  x0: number;
  x1: number;
  y?: number;
}) {
  return (
    <g
      data-testid="lab-platform"
      data-x0={x0.toFixed(1)}
      data-x1={x1.toFixed(1)}
    >
      <rect
        x={x0}
        y={y}
        width={Math.max(x1 - x0, 0)}
        height={10}
        className="fill-slate-300 dark:fill-slate-600"
      />
      <line
        x1={x0}
        y1={y}
        x2={x0}
        y2={y - 30}
        className="stroke-slate-500"
        strokeWidth={2}
      />
      <line
        x1={x1}
        y1={y}
        x2={x1}
        y2={y - 30}
        className="stroke-slate-500"
        strokeWidth={2}
      />
    </g>
  );
}

/** A train car from x0 (back) to x1 (front), roof at y = top (default −22), wheels on y = 20. */
export function Train({
  x0,
  x1,
  top = -22,
  windows = true,
}: {
  x0: number;
  x1: number;
  top?: number;
  windows?: boolean;
}) {
  const w = Math.max(x1 - x0, 0);
  return (
    <g data-testid="lab-train" data-x0={x0.toFixed(1)} data-x1={x1.toFixed(1)}>
      <rect
        x={x0}
        y={top}
        width={w}
        height={12 - top}
        rx={6}
        className="fill-indigo-500 dark:fill-indigo-400"
      />
      {windows &&
        Array.from({ length: 4 }, (_, i) => (
          <rect
            key={i}
            x={x0 + (w * (i + 0.25)) / 4}
            y={-16}
            width={w / 8}
            height={12}
            rx={2}
            className="fill-indigo-100 dark:fill-indigo-900"
          />
        ))}
      <circle
        cx={x0 + w * 0.15}
        cy={16}
        r={5}
        className="fill-slate-700 dark:fill-slate-300"
      />
      <circle
        cx={x0 + w * 0.85}
        cy={16}
        r={5}
        className="fill-slate-700 dark:fill-slate-300"
      />
    </g>
  );
}

/** A standing person (observer) at x, feet on y = 20 (on the platform or in a car). */
export function Person({
  x,
  y = 20,
  testId,
}: {
  x: number;
  y?: number;
  testId?: string;
}) {
  return (
    <g
      data-testid={testId}
      data-x={x.toFixed(1)}
      className="stroke-slate-800 dark:stroke-slate-100"
      strokeWidth={2}
      fill="none"
    >
      <circle cx={x} cy={y - 34} r={5} />
      <line x1={x} y1={y - 29} x2={x} y2={y - 12} />
      <line x1={x} y1={y - 12} x2={x - 5} y2={y} />
      <line x1={x} y1={y - 12} x2={x + 5} y2={y} />
      <line x1={x - 7} y1={y - 23} x2={x + 7} y2={y - 23} />
    </g>
  );
}

/** A speed radar: a box with a dish and a readout slot, aimed along +x, at x on the ground. */
export function Radar({
  x,
  y = 20,
  reading,
}: {
  x: number;
  y?: number;
  reading?: string;
}) {
  return (
    <g data-testid="lab-radar">
      <line
        x1={x}
        y1={y}
        x2={x}
        y2={y - 18}
        className="stroke-slate-500"
        strokeWidth={2}
      />
      <rect
        x={x - 9}
        y={y - 30}
        width={18}
        height={12}
        rx={2}
        className="fill-slate-700 dark:fill-slate-300"
      />
      <path
        d={`M ${x + 9} ${y - 30} q 8 6 0 12`}
        className="stroke-amber-500"
        strokeWidth={2}
        fill="none"
      />
      {reading !== undefined && (
        <text
          x={x}
          y={y - 36}
          textAnchor="middle"
          fontSize={10}
          className="fill-current"
        >
          {reading}
        </text>
      )}
    </g>
  );
}

/** A flat mirror from (x - w/2, y) to (x + w/2, y), silvered side facing `facing`. */
export function Mirror({
  x,
  y,
  w = 40,
  facing = "down",
}: {
  x: number;
  y: number;
  w?: number;
  facing?: "up" | "down";
}) {
  const back = facing === "down" ? y - 3 : y + 3;
  return (
    <g data-testid="lab-mirror">
      <line
        x1={x - w / 2}
        y1={back}
        x2={x + w / 2}
        y2={back}
        className="stroke-slate-400"
        strokeWidth={4}
      />
      <line
        x1={x - w / 2}
        y1={y}
        x2={x + w / 2}
        y2={y}
        className="stroke-sky-300"
        strokeWidth={2}
      />
    </g>
  );
}

/** A photon: a bright dot with a short glow, optionally with its trail so far. */
export function Photon({
  x,
  y,
  trail,
}: {
  x: number;
  y: number;
  trail?: readonly (readonly [number, number])[];
}) {
  return (
    <g data-testid="lab-photon" data-x={x.toFixed(2)} data-y={y.toFixed(2)}>
      {trail && trail.length > 1 && (
        <polyline
          points={trail.map(([px, py]) => `${px},${py}`).join(" ")}
          className="stroke-amber-400"
          strokeWidth={1.5}
          fill="none"
          strokeDasharray="3 2"
        />
      )}
      <circle cx={x} cy={y} r={6} className="fill-amber-300 opacity-40" />
      <circle cx={x} cy={y} r={3} className="fill-amber-500" />
    </g>
  );
}

/** A lightning bolt from the sky (y = top) down to (x, y). */
export function Bolt({
  x,
  y,
  top = -95,
  testId,
}: {
  x: number;
  y: number;
  top?: number;
  testId?: string;
}) {
  const h = y - top;
  const d = [
    [x - 6, top],
    [x + 4, top + h * 0.35],
    [x - 4, top + h * 0.45],
    [x + 6, top + h * 0.8],
    [x, y],
  ]
    .map(([px, py], i) => `${i === 0 ? "M" : "L"} ${px} ${py}`)
    .join(" ");
  return (
    <path
      d={d}
      data-testid={testId}
      className="stroke-amber-400"
      strokeWidth={3}
      fill="none"
      strokeLinejoin="round"
    />
  );
}
