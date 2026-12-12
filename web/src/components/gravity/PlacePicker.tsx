import { ToggleGroup } from "radix-ui";
import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import { placeName } from "../../scenarios/gravity/labels";
import { isPlaceId, PLACE_IDS, type PlaceId } from "../../scenarios/gravity/presets";

const item =
  "rounded-full border border-slate-300 px-3 py-1.5 text-sm data-[state=on]:border-accent data-[state=on]:bg-accent data-[state=on]:text-white";

/** The eight places, as a single-choice toggle group (arrow keys move between them). */
export default function PlacePicker({
  value,
  onChange,
  locale,
}: {
  value: PlaceId;
  onChange: (place: PlaceId) => void;
  locale: Locale;
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="font-medium">{m.place_heading({}, { locale })}</legend>
      <ToggleGroup.Root
        type="single"
        value={value}
        onValueChange={(next) => {
          if (isPlaceId(next)) onChange(next); // "" = the active item pressed again: keep it
        }}
        className="flex flex-wrap gap-2"
        data-testid="place-picker"
      >
        {PLACE_IDS.map((id) => (
          <ToggleGroup.Item key={id} value={id} className={item} data-testid={`place-${id}`}>
            {placeName(id, locale)}
          </ToggleGroup.Item>
        ))}
      </ToggleGroup.Root>
    </fieldset>
  );
}
