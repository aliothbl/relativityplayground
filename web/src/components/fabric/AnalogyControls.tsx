import { ToggleGroup } from "radix-ui";
import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import {
  type AnalogyObject,
  MAX_OBJECTS,
  type Weight,
  addObject,
  isWeight,
  moveObject,
  removeObject,
  setWeight,
} from "../../scenarios/fabric/analogy";

const STEP = 0.05;
const item =
  "rounded-full border border-slate-300 px-3 py-1 text-sm data-[state=on]:border-accent data-[state=on]:bg-accent data-[state=on]:text-white";
const button = "rounded-full border border-slate-300 px-3 py-1 text-sm disabled:opacity-40";
const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-STEP, 0],
  ArrowRight: [STEP, 0],
  ArrowUp: [0, -STEP],
  ArrowDown: [0, STEP],
};

const weightName = (w: Weight, o: { locale: Locale }): string =>
  w === 1 ? m.fabric_weight_1({}, o) : w === 2 ? m.fabric_weight_2({}, o) : m.fabric_weight_3({}, o);

/** The analogy's objects: weight, keyboard move, remove; add up to 3. */
export default function AnalogyControls({
  objects,
  onChange,
  locale,
}: {
  objects: readonly AnalogyObject[];
  onChange: (objects: AnalogyObject[]) => void;
  locale: Locale;
}) {
  const o = { locale };
  return (
    <fieldset className="space-y-3" data-testid="analogy-controls">
      <legend className="font-medium">{m.fabric_analogy_objects({}, o)}</legend>
      <p className="text-sm">{m.fabric_analogy_hint({}, o)}</p>
      <ul className="space-y-3">
        {objects.map((obj, i) => {
          const number = String(i + 1);
          return (
            <li key={i} className="flex flex-wrap items-center gap-2" data-testid={`analogy-item-${i}`}>
              <button
                type="button"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-sm font-bold text-white"
                aria-label={m.fabric_analogy_move({ number }, o)}
                data-testid={`analogy-move-${i}`}
                onKeyDown={(e) => {
                  const d = ARROWS[e.key];
                  if (!d) return;
                  e.preventDefault();
                  onChange(moveObject(objects, i, obj.x + d[0], obj.y + d[1]));
                }}
              >
                {number}
              </button>
              <ToggleGroup.Root
                type="single"
                value={String(obj.weight)}
                onValueChange={(next) => {
                  const w = Number(next);
                  if (isWeight(w)) onChange(setWeight(objects, i, w));
                }}
                className="flex gap-1"
                aria-label={m.fabric_analogy_weight({ number }, o)}
              >
                {([1, 2, 3] as const).map((w) => (
                  <ToggleGroup.Item key={w} value={String(w)} className={item} data-testid={`analogy-weight-${i}-${w}`}>
                    {weightName(w, o)}
                  </ToggleGroup.Item>
                ))}
              </ToggleGroup.Root>
              <button
                type="button"
                className={button}
                disabled={objects.length <= 1}
                aria-label={m.fabric_analogy_remove({ number }, o)}
                data-testid={`analogy-remove-${i}`}
                onClick={() => onChange(removeObject(objects, i))}
              >
                ×
              </button>
            </li>
          );
        })}
      </ul>
      <button
        type="button"
        className={button}
        disabled={objects.length >= MAX_OBJECTS}
        data-testid="analogy-add"
        onClick={() => onChange(addObject(objects))}
      >
        {m.fabric_analogy_add({}, o)}
      </button>
      <p className="text-sm">{m.fabric_analogy_one_object({}, o)}</p>
    </fieldset>
  );
}
