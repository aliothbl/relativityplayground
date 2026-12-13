/**
 * pt-BR glossary (SPEC i18n-pt-review): the one term pt.json uses for each concept, and the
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
