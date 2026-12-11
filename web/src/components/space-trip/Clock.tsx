/** SVG dial plus a digital readout; the hand angle and the time come from LaunchView's progress. */
export default function Clock({
  label,
  time,
  angle,
  ariaLabel,
  testId,
}: {
  label: string;
  time: string;
  angle: number;
  ariaLabel: string;
  testId: string;
}) {
  const ticks = Array.from({ length: 12 }, (_, i) => i * 30);
  return (
    <figure className="flex flex-col items-center gap-1" aria-label={ariaLabel} data-testid={testId}>
      <svg viewBox="0 0 100 100" width="112" height="112" aria-hidden="true">
        <circle cx="50" cy="50" r="46" className="fill-white stroke-slate-400 dark:fill-slate-800" strokeWidth="3" />
        {ticks.map((t) => (
          <line
            key={t}
            x1="50"
            y1="8"
            x2="50"
            y2="14"
            transform={`rotate(${t} 50 50)`}
            className="stroke-slate-500"
            strokeWidth="2"
          />
        ))}
        <line
          x1="50"
          y1="50"
          x2="50"
          y2="16"
          transform={`rotate(${angle} 50 50)`}
          className="stroke-accent"
          strokeWidth="4"
          strokeLinecap="round"
          data-testid={`${testId}-hand`}
        />
        <circle cx="50" cy="50" r="4" className="fill-accent" />
      </svg>
      <figcaption className="text-center text-sm">
        <span className="block font-medium">{label}</span>
        <span className="block tabular-nums" data-testid={`${testId}-time`}>
          {time}
        </span>
      </figcaption>
    </figure>
  );
}
