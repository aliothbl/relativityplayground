/** Locales the site is built for (Phase 4: pt-BR, es). */
export const LOCALES = ["en", "pt", "es"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

/**
 * Locales announced to visitors: in the language switcher, `hreflang` alternates and root language
 * detection. A built locale that is not public is `noindex` and reachable only by direct URL, so it
 * can be reviewed on the real site before launch (SPEC i18n-pt-routing → i18n-pt-review).
 */
export const PUBLIC_LOCALES: readonly Locale[] = ["en", "pt", "es"];

/** BCP 47 tag for `<html lang>` and `hreflang`; `og:locale` uses the underscore form. */
export const LANG_TAG: Readonly<Record<Locale, string>> = { en: "en", pt: "pt-BR", es: "es" };
export const OG_LOCALE: Readonly<Record<Locale, string>> = { en: "en_US", pt: "pt_BR", es: "es_ES" };

export function isLocale(value: string | undefined | null): value is Locale {
  return (LOCALES as readonly string[]).includes(value ?? "");
}

export const isPublicLocale = (l: Locale): boolean => PUBLIC_LOCALES.includes(l);

/** Locales offered in the switcher on a page in `current`: the public ones, plus the current one. */
export function switcherLocales(current: Locale): Locale[] {
  return LOCALES.filter((l) => isPublicLocale(l) || l === current);
}

/**
 * URL prefix of a locale: the default locale (English) is unprefixed, the others live under
 * `/<locale>` (SPEC i18n-en-unprefixed).
 */
export const localePrefix = (l: Locale): string => (l === DEFAULT_LOCALE ? "" : `/${l}`);

/** A path in a locale: `localeHref("pt", "/about/")` → `/pt/about/`, `localeHref("en", "/")` → `/`. */
export const localeHref = (l: Locale, path = "/"): string => `${localePrefix(l)}${path}`;

/** Static paths over every locale for a `[...locale]` route: English gets no segment. */
export const localeStaticPaths = () =>
  LOCALES.map((locale) => ({
    params: { locale: locale === DEFAULT_LOCALE ? undefined : locale },
    props: { locale },
  }));

/**
 * The same page in another locale: drops a leading locale segment (also a legacy `/en`), then
 * adds the target's prefix; the rest of the path is kept.
 */
export function localizedPath(pathname: string, to: Locale): string {
  const first = pathname.split("/")[1] ?? "";
  const rest = isLocale(first) ? pathname.slice(first.length + 1) : pathname;
  return localeHref(to, rest.startsWith("/") ? rest : `/${rest}`);
}

/**
 * Root language choice: the remembered locale if public, else the first public locale matching
 * the browser's languages (by primary subtag), else the default. Pure, so the inline root script
 * and the tests share one rule (the root page inlines a copy generated from this source).
 */
export function pickLocale(
  remembered: string | null,
  languages: readonly string[],
  publicLocales: readonly string[] = PUBLIC_LOCALES,
): string {
  if (remembered && publicLocales.includes(remembered)) return remembered;
  for (const lang of languages) {
    const primary = lang.toLowerCase().split("-")[0] ?? "";
    if (publicLocales.includes(primary)) return primary;
  }
  return DEFAULT_LOCALE;
}
