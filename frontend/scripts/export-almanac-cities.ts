// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Write almanac city coordinates for the calc-engine festival generator.
 * Usage: npx tsx scripts/export-almanac-cities.ts
 */
import fs from "node:fs";
import path from "node:path";

import { ALMANAC_CITIES } from "../src/shared/config/cities";

const out = path.join(process.cwd(), "scripts", ".tmp-almanac-cities.json");
fs.writeFileSync(
  out,
  JSON.stringify(
    ALMANAC_CITIES.map((c) => ({
      slug: c.slug,
      name: c.name,
      country: c.country,
      latitude: c.latitude,
      longitude: c.longitude,
      timezone: c.timezone,
    })),
    null,
    2,
  ),
);
console.log(`Wrote ${ALMANAC_CITIES.length} cities to ${out}`);
