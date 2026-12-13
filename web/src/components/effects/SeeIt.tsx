import { Tabs } from "radix-ui";
import type { Locale } from "../../lib/locales";
import { m } from "../../paraglide/messages.js";
import {
  type Look,
  type SeeId,
  isSeeId,
} from "../../scenarios/space-trip/state";
import ContractionVisual from "./ContractionVisual";
import DopplerVisual from "./DopplerVisual";
import SpacetimeDiagram from "./SpacetimeDiagram";
import StarfieldView from "./StarfieldView";

const tab =
  "rounded-full border border-slate-300 px-3 py-1.5 text-sm data-[state=active]:border-accent data-[state=active]:bg-accent data-[state=active]:text-white";

/**
 * "See it" panel (Phase 3): one tab per visual effect, all driven by the Space Trip speed slider
 * (single state). The active tab lives in the scenario state, so it is in the URL (`see`).
 */
export default function SeeIt({
  see,
  onSee,
  look,
  onLook,
  gap,
  distanceM,
  gamma,
  roundTrip,
  destination,
  speed,
  locale,
}: {
  see: SeeId;
  onSee: (see: SeeId) => void;
  look: Look;
  onLook: (look: Look) => void;
  gap: number;
  distanceM: number;
  gamma: number;
  roundTrip: boolean;
  destination: string;
  speed: string;
  locale: Locale;
}) {
  const o = { locale };
  return (
    <section
      aria-labelledby="see-heading"
      className="space-y-3"
      data-testid="see-it"
    >
      <h2 id="see-heading" className="text-lg font-semibold">
        {m.see_heading({}, o)}
      </h2>
      <Tabs.Root
        value={see}
        onValueChange={(v) => isSeeId(v) && onSee(v)}
        className="space-y-3"
      >
        <Tabs.List
          aria-label={m.see_tabs_label({}, o)}
          className="flex flex-wrap gap-2"
        >
          <Tabs.Trigger
            value="contraction"
            className={tab}
            data-testid="see-tab-contraction"
          >
            {m.see_tab_contraction({}, o)}
          </Tabs.Trigger>
          <Tabs.Trigger
            value="colors"
            className={tab}
            data-testid="see-tab-colors"
          >
            {m.see_tab_doppler({}, o)}
          </Tabs.Trigger>
          <Tabs.Trigger
            value="stars"
            className={tab}
            data-testid="see-tab-stars"
          >
            {m.see_tab_aberration({}, o)}
          </Tabs.Trigger>
          <Tabs.Trigger
            value="diagram"
            className={tab}
            data-testid="see-tab-diagram"
          >
            {m.see_tab_diagram({}, o)}{" "}
            <span className="ml-1 rounded-full border border-current px-1.5 text-xs opacity-80">
              {m.diagram_level({}, o)}
            </span>
          </Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="contraction">
          <ContractionVisual
            gap={gap}
            distanceM={distanceM}
            gamma={gamma}
            destination={destination}
            speed={speed}
            locale={locale}
          />
        </Tabs.Content>
        <Tabs.Content value="colors">
          <DopplerVisual
            gap={gap}
            look={look}
            onLook={onLook}
            speed={speed}
            locale={locale}
          />
        </Tabs.Content>
        <Tabs.Content value="stars">
          <StarfieldView gap={gap} speed={speed} locale={locale} />
        </Tabs.Content>
        <Tabs.Content value="diagram">
          <SpacetimeDiagram
            gap={gap}
            distanceM={distanceM}
            roundTrip={roundTrip}
            destination={destination}
            locale={locale}
          />
        </Tabs.Content>
      </Tabs.Root>
    </section>
  );
}
