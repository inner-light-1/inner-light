// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Export ALMANAC_CITIES as JSON for calc-engine year-stats sampling.
 * Usage: npx tsx scripts/export-almanac-cities-json.ts [out.json]
 */
import fs from "node:fs";
import path from "node:path";

import { ALMANAC_CITIES } from "../src/shared/config/cities";

const out = path.resolve(process.argv[2] ?? "scripts/.tmp-almanac-cities.json");
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, `${JSON.stringify(ALMANAC_CITIES, null, 2)}\n`, "utf8");
console.log(`wrote ${out} (${ALMANAC_CITIES.length} cities)`);
