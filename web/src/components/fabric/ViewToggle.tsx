import { ToggleGroup } from "radix-ui";
import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import type { FabricView } from "../../scenarios/fabric/state";

const item = "flex-1 rounded-md px-3 py-1.5 text-sm font-medium data-[state=on]:bg-accent data-[state=on]:text-white";

/** Real shape ↔ Analogy (rubber sheet). */
export default function ViewToggle({
  value,
  onChange,
  locale,
}: {
  value: FabricView;
  onChange: (v: FabricView) => void;
  locale: Locale;
}) {
  const o = { locale };
  return (
    <ToggleGroup.Root
      type="single"
      value={value}
      onValueChange={(next) => {
        if (next === "real" || next === "analogy") onChange(next);
      }}
      className="flex gap-1 rounded-lg border border-slate-300 p-1"
      aria-label={m.fabric_view_label({}, o)}
      data-testid="view-toggle"
    >
      <ToggleGroup.Item value="real" className={item} data-testid="view-real">
        {m.fabric_view_real({}, o)}
      </ToggleGroup.Item>
      <ToggleGroup.Item value="analogy" className={item} data-testid="view-analogy">
        {m.fabric_view_analogy({}, o)}
      </ToggleGroup.Item>
    </ToggleGroup.Root>
  );
}
