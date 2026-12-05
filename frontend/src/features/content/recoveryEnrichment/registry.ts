import { BIRTH_CHART_ENRICHMENT } from "@/features/content/recoveryEnrichment/content/birthChart";
import { CALENDAR_2027_ENRICHMENT } from "@/features/content/recoveryEnrichment/content/calendar2027";
import {
  CHOGHADIYA_ENRICHED_CITIES,
  CHOGHADIYA_HUB_ENRICHMENT,
  choghadiyaCityEnrichment,
} from "@/features/content/recoveryEnrichment/content/choghadiya";
import { DEGREES_TO_NAKSHATRA_ENRICHMENT } from "@/features/content/recoveryEnrichment/content/degreesToNakshatra";
import { LIFE_PATH_ENRICHMENT } from "@/features/content/recoveryEnrichment/content/lifePath";
import { MOON_PHASE_ENRICHMENT } from "@/features/content/recoveryEnrichment/content/moonPhase";
import { PANCHANG_HUB_ENRICHMENT } from "@/features/content/recoveryEnrichment/content/panchang";
import { SIDEREAL_VS_TROPICAL_ENRICHMENT } from "@/features/content/recoveryEnrichment/content/siderealVsTropical";
import { VIRGO_WEEKLY_ENRICHMENT } from "@/features/content/recoveryEnrichment/content/virgoWeekly";
import type { CoreEnrichmentContent } from "@/features/content/recoveryEnrichment/types";

/** Enrichment blocks for Bing / GSC winners, keyed by core pathname. */
export const CORE_ENRICHMENTS: CoreEnrichmentContent[] = [
  CHOGHADIYA_HUB_ENRICHMENT,
  ...CHOGHADIYA_ENRICHED_CITIES.map(choghadiyaCityEnrichment),
  SIDEREAL_VS_TROPICAL_ENRICHMENT,
  VIRGO_WEEKLY_ENRICHMENT,
  DEGREES_TO_NAKSHATRA_ENRICHMENT,
  MOON_PHASE_ENRICHMENT,
  CALENDAR_2027_ENRICHMENT,
  PANCHANG_HUB_ENRICHMENT,
  BIRTH_CHART_ENRICHMENT,
  LIFE_PATH_ENRICHMENT,
];

const BY_PATH = new Map(CORE_ENRICHMENTS.map((entry) => [entry.path, entry]));

export function getCoreEnrichment(path: string): CoreEnrichmentContent | null {
  const bare = path.split("?")[0].split("#")[0];
  const normalized = bare.length > 1 && bare.endsWith("/") ? bare.slice(0, -1) : bare || "/";
  return BY_PATH.get(normalized) ?? null;
}

/** Throws when an enrichment path is not registered (wiring guard for page.tsx). */
export function requireCoreEnrichment(path: string): CoreEnrichmentContent {
  const entry = getCoreEnrichment(path);
  if (!entry) throw new Error(`No core enrichment registered for ${path}`);
  return entry;
}
