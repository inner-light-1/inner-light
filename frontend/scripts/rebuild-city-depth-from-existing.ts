// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Rebuild city-depth JSON from existing files + catalogue cities when year-stats
 * JSON is missing. Fixes duration labels, drops monsoon wording, keeps Nearby once.
 */
import fs from "node:fs";
import path from "node:path";

import { ALMANAC_CITIES } from "../src/shared/config/cities";
import {
  generateCityDepthFromStats,
  normalizeDurationLabel,
} from "./generate-city-depth";

type Existing = {
  timezone?: string;
  sunriseSunset?: string;
  rahuKaal?: string;
  choghadiya?: string;
  howToUse?: string;
};

function pick(re: RegExp, text: string, fallback: string): string {
  const m = text.match(re);
  return m?.[1] ? normalizeDurationLabel(m[1]) : fallback;
}

function parseExisting(slug: string, city: (typeof ALMANAC_CITIES)[number], raw: Existing) {
  const blob = [raw.timezone, raw.sunriseSunset, raw.rahuKaal, raw.choghadiya, raw.howToUse]
    .filter(Boolean)
    .join(" ");

  const earliestSunrise = pick(
    /sunrise ranges from about ([0-9]{1,2}:[0-9]{2} [AP]M)/i,
    blob,
    pick(/sunrise between about ([0-9]{1,2}:[0-9]{2} [AP]M)/i, blob, "6:00 AM"),
  );
  const latestSunrise = pick(
    /to about ([0-9]{1,2}:[0-9]{2} [AP]M) on the local clock/i,
    blob,
    pick(/and ([0-9]{1,2}:[0-9]{2} [AP]M) across the year/i, blob, "7:00 AM"),
  );
  const shortestDay = pick(
    /daytime falls near ([0-9]+ h [0-9]+ min)/i,
    blob,
    pick(/day length from about ([0-9]+ h [0-9]+ min)/i, blob, "10 h 0 min"),
  );
  const longestDay = pick(
    /daytime reaches about ([0-9]+ h [0-9]+ min)/i,
    blob,
    pick(/to about ([0-9]+ h [0-9]+ min) in the long/i, blob, "14 h 0 min"),
  );
  const minRahu = pick(
    /runs about ([0-9]+ h [0-9]+ min) on shorter/i,
    blob,
    pick(/Rahu Kaal spans near ([0-9]+ h [0-9]+ min)/i, blob, "1 h 15 min"),
  );
  const maxRahu = pick(
    /to about ([0-9]+ h [0-9]+ min) on longer/i,
    blob,
    pick(/to ([0-9]+ h [0-9]+ min)\./i, blob, "1 h 45 min"),
  );

  return {
    slug,
    name: city.name,
    country: city.country,
    latitude: city.latitude,
    longitude: city.longitude,
    timezone: city.timezone,
    year: 2026,
    shortestDay: normalizeDurationLabel(shortestDay),
    longestDay: normalizeDurationLabel(longestDay),
    earliestSunrise,
    latestSunrise,
    minRahu: normalizeDurationLabel(minRahu),
    maxRahu: normalizeDurationLabel(maxRahu),
  };
}

const depthDir = path.join(process.cwd(), "data/panchang/city-depth");
const statsPath = path.join(process.cwd(), "scripts/.tmp-city-year-stats.json");
const out: Record<string, ReturnType<typeof parseExisting>> = {};

for (const city of ALMANAC_CITIES) {
  const file = path.join(depthDir, `${city.slug}.json`);
  if (!fs.existsSync(file)) continue;
  const raw = JSON.parse(fs.readFileSync(file, "utf8")) as Existing;
  out[city.slug] = parseExisting(city.slug, city, raw);
}

fs.writeFileSync(statsPath, `${JSON.stringify(out, null, 2)}\n`, "utf8");
console.log(`wrote ${statsPath} (${Object.keys(out).length} cities)`);
generateCityDepthFromStats(out);
