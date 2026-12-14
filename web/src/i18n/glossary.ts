/**
 * Glossaries per locale (SPECs i18n-pt-review, i18n-es): the one term each file uses for a concept
 * (field `pt` holds that locale's term), and the
 * variants it must never use. Owner decisions during the review update this file; the test in
 * glossary.test.ts enforces it over pt.json.
 */
export interface GlossaryEntry {
  en: string;
  pt: string;
  /** Lower-case variants that must not appear in pt.json. */
  forbidden: readonly string[];
}

export const GLOSSARY_PT: readonly GlossaryEntry[] = [
  { en: "time dilation", pt: "dilatação do tempo", forbidden: ["dilatação temporal", "dilatação de tempo"] },
  { en: "length contraction", pt: "contração do comprimento", forbidden: ["contração de comprimento", "contração de lorentz"] },
  { en: "Lorentz factor", pt: "fator de Lorentz", forbidden: ["fator gama", "fator lorentz"] },
  { en: "proper time", pt: "tempo próprio", forbidden: ["tempo adequado", "tempo apropriado"] },
  { en: "worldline", pt: "linha de mundo", forbidden: ["linha de universo", "linha-mundo", "linha do mundo"] }, // owner 2026-12-13
  { en: "light cone", pt: "cone de luz", forbidden: ["cone luminoso", "cone da luz"] },
  { en: "spacetime", pt: "espaço-tempo", forbidden: ["espaçotempo", "espaço tempo"] },
  { en: "light-year", pt: "ano-luz", forbidden: ["anos luz", "ano luz"] },
  { en: "speed of light", pt: "velocidade da luz", forbidden: ["rapidez da luz"] },
  { en: "event horizon", pt: "horizonte de eventos", forbidden: ["horizonte dos eventos", "horizonte de evento "] },
  { en: "photon sphere", pt: "esfera de fótons", forbidden: ["esfera fotônica", "esfera de fótão"] },
  { en: "black hole", pt: "buraco negro", forbidden: ["buraco preto"] },
  { en: "twin paradox", pt: "paradoxo dos gêmeos", forbidden: ["paradoxo dos gemeos", "paradoxo do gêmeo"] },
  { en: "rubber sheet", pt: "lençol elástico", forbidden: ["folha de borracha", "lençol de borracha", "membrana de borracha"] },
  { en: "Space Trip", pt: "Viagem Espacial", forbidden: ["viagem no espaço"] },
  { en: "Gravity Clocks", pt: "Relógios da Gravidade", forbidden: ["relógios gravitacionais"] },
  { en: "Spacetime Fabric", pt: "Tecido do Espaço-Tempo", forbidden: ["malha do espaço-tempo", "tecido espaço-tempo"] },
  { en: "Why?", pt: "Por quê?", forbidden: ["porque?", "por que?"] },
  { en: "Curious (depth)", pt: "Curioso", forbidden: ["para curiosos", "intermediário"] }, // owner 2026-12-13
];

/** Spanish glossary (SPEC i18n-es): same rule, enforced over es.json by glossary.test.ts. */
export const GLOSSARY_ES: readonly GlossaryEntry[] = [
  { en: "time dilation", pt: "dilatación del tiempo", forbidden: ["dilatación temporal", "dilatación de tiempo"] },
  { en: "length contraction", pt: "contracción de la longitud", forbidden: ["contracción de longitud", "contracción de lorentz"] },
  { en: "Lorentz factor", pt: "factor de Lorentz", forbidden: ["factor gamma", "factor lorentz"] },
  { en: "proper time", pt: "tiempo propio", forbidden: ["tiempo apropiado", "tiempo adecuado"] },
  { en: "worldline", pt: "línea de universo", forbidden: ["línea de mundo", "línea del mundo", "línea-mundo"] },
  { en: "light cone", pt: "cono de luz", forbidden: ["cono luminoso", "cono de la luz"] },
  { en: "spacetime", pt: "espacio-tiempo", forbidden: ["espaciotiempo", "espacio tiempo"] },
  { en: "event horizon", pt: "horizonte de eventos", forbidden: ["horizonte de sucesos"] }, // owner 2026-12-13
  { en: "photon sphere", pt: "esfera de fotones", forbidden: ["esfera fotónica"] },
  { en: "black hole", pt: "agujero negro", forbidden: ["hoyo negro"] },
  { en: "twin paradox", pt: "paradoja de los gemelos", forbidden: ["paradoja del gemelo", "paradoja de gemelos"] },
  { en: "rubber sheet", pt: "lámina elástica", forbidden: ["sábana elástica", "hoja de goma", "lámina de goma"] },
  { en: "Space Trip", pt: "Viaje Espacial", forbidden: ["viaje por el espacio"] },
  { en: "Gravity Clocks", pt: "Relojes de la Gravedad", forbidden: ["relojes gravitacionales"] },
  { en: "Spacetime Fabric", pt: "Tejido del Espacio-Tiempo", forbidden: ["malla del espacio-tiempo"] },
  { en: "car", pt: "auto", forbidden: ["coche", "carro"] }, // owner 2026-12-13
];
