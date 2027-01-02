import { m } from "../paraglide/messages.js";
import type { Locale } from "./locales";

/** Every page of the site, for Open Graph images and meta (SPEC site-share-donate-pwa). */
export const PAGE_IDS = [
  "home",
  "space-trip",
  "gravity-clocks",
  "spacetime-fabric",
  "about",
  "lab",
  "lab-train-light",
  "lab-light-clock",
  "lab-simultaneity",
  "lab-twins-live",
  "lab-minkowski",
  "lab-starflight",
  "lab-general-relativity",
] as const;
export type PageId = (typeof PAGE_IDS)[number];

export const REPO_URL = "https://github.com/aliothbl/relativityplayground";
export const ISSUES_URL = `${REPO_URL}/issues`;
export const LIBRARY_DOCS_URL =
  "https://aliothbl.github.io/relativityplayground/";

/** Star catalogue of lab module 6 (src/lab/starflight/stars.json) and its licence. */
export const STARS_URL = "https://github.com/astronexus/HYG-Database";
export const STARS_LICENCE_URL =
  "https://creativecommons.org/licenses/by-sa/4.0/";

/** Title and description shown in the page meta and drawn on its preview image (all from en.json). */
export function pageText(
  id: PageId,
  locale: Locale,
): { title: string; description: string } {
  const o = { locale };
  switch (id) {
    case "home":
      return {
        title: m.site_name({}, o),
        description: m.site_description({}, o),
      };
    case "space-trip":
      return {
        title: m.space_trip_title({}, o),
        description: m.space_trip_description({}, o),
      };
    case "gravity-clocks":
      return {
        title: m.gravity_title({}, o),
        description: m.gravity_description({}, o),
      };
    case "spacetime-fabric":
      return {
        title: m.fabric_title({}, o),
        description: m.fabric_description({}, o),
      };
    case "about":
      return {
        title: m.about_title({}, o),
        description: m.about_description({}, o),
      };
    case "lab":
      return {
        title: m.lab_title({}, o),
        description: m.lab_description({}, o),
      };
    case "lab-train-light":
      return {
        title: m.lab_module_train_light({}, o),
        description: m.lab_tl_description({}, o),
      };
    case "lab-light-clock":
      return {
        title: m.lab_module_light_clock({}, o),
        description: m.lab_lc_description({}, o),
      };
    case "lab-simultaneity":
      return {
        title: m.lab_module_simultaneity({}, o),
        description: m.lab_sim_description({}, o),
      };
    case "lab-twins-live":
      return {
        title: m.lab_module_twins_live({}, o),
        description: m.lab_tw_description({}, o),
      };
    case "lab-minkowski":
      return {
        title: m.lab_module_minkowski({}, o),
        description: m.lab_mk_description({}, o),
      };
    case "lab-starflight":
      return {
        title: m.lab_module_starflight({}, o),
        description: m.lab_sf_description({}, o),
      };
    case "lab-general-relativity":
      return {
        title: m.lab_module_general_relativity({}, o),
        description: m.lab_gr_description({}, o),
      };
  }
}

/** Path of the page's 1200×630 preview image, rendered at build time. */
export const ogImagePath = (id: PageId, locale: Locale): string =>
  `/og/${locale}/${id}.png`;
