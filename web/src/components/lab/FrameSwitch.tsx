import { ToggleGroup } from "radix-ui";

/** "View from the train / from the platform" — the frame switch every lab module keeps at hand. */
export default function FrameSwitch({
  label,
  frames,
  value,
  onChange,
  disabled = false,
}: {
  label: string;
  /** Labels, in frame order (index 0 = the scene's ground frame). */
  frames: readonly string[];
  value: number;
  onChange: (frame: number) => void;
  disabled?: boolean;
}) {
  return (
    <ToggleGroup.Root
      type="single"
      aria-label={label}
      value={String(value)}
      onValueChange={(v) => v !== "" && onChange(Number(v))}
      disabled={disabled}
      className="mt-3 inline-flex rounded-lg border border-slate-300 p-1 dark:border-slate-600"
      data-testid="lab-frame"
    >
      {frames.map((f, i) => (
        <ToggleGroup.Item
          key={f}
          value={String(i)}
          className="min-h-11 rounded-md px-3 text-sm font-semibold data-[state=on]:bg-accent data-[state=on]:text-white disabled:opacity-50"
          data-testid={`lab-frame-${i}`}
        >
          {f}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  );
}
