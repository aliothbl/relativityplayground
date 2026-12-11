import { type AgeBucket, ageBucket } from "../../scenarios/space-trip/ages";

const HAIR: Record<AgeBucket, string> = {
  child: "#8b5a2b",
  young: "#5b3a1e",
  adult: "#4a3a2e",
  senior: "#d4d4d8",
};

/** A simple SVG face that looks older with each bucket: smaller for a child, grey hair and lines when senior. */
export default function Avatar({ age, label, testId }: { age: number; label: string; testId: string }) {
  const bucket = ageBucket(age);
  const scale = bucket === "child" ? 0.8 : 1;
  return (
    <svg
      viewBox="0 0 64 64"
      width="64"
      height="64"
      role="img"
      aria-label={label}
      data-bucket={bucket}
      data-testid={testId}
    >
      <g transform={`translate(32 36) scale(${scale}) translate(-32 -36)`}>
        <circle cx="32" cy="36" r="20" fill="#f1c9a5" />
        <path d="M12 32 Q14 12 32 12 Q50 12 52 32 Q44 22 32 22 Q20 22 12 32Z" fill={HAIR[bucket]} />
        <circle cx="25" cy="36" r="2" fill="#1f2937" />
        <circle cx="39" cy="36" r="2" fill="#1f2937" />
        <path d="M25 46 Q32 51 39 46" stroke="#1f2937" strokeWidth="2" fill="none" strokeLinecap="round" />
        {(bucket === "adult" || bucket === "senior") && (
          <path d="M22 31 H28 M36 31 H42" stroke="#9a6b4f" strokeWidth="1.5" strokeLinecap="round" />
        )}
        {bucket === "senior" && (
          <g stroke="#b07f63" strokeWidth="1" fill="none" strokeLinecap="round">
            <path d="M20 40 Q19 43 21 45" />
            <path d="M44 40 Q45 43 43 45" />
            <path d="M27 26 H37" />
          </g>
        )}
      </g>
    </svg>
  );
}
