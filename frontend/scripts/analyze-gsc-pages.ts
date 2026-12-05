// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * One-off: compare GSC Pages.csv impressions against shouldIndex.
 * Usage: npx tsx scripts/analyze-gsc-pages.ts <path/to/Pages.csv>
 *        (or set GSC_PAGES_CSV)
 */
import fs from "node:fs";
import { shouldIndex } from "../src/lib/seo/indexPolicy";

const csvPath = process.argv[2] || process.env.GSC_PAGES_CSV?.trim() || "./Pages.csv";

const text = fs.readFileSync(csvPath, "utf8");
const lines = text.trim().split(/\r?\n/).slice(1);

type Row = { url: string; clicks: number; impressions: number };

function parseRow(line: string): Row | null {
  // Top pages,Clicks,Impressions,CTR,Position
  const match = line.match(/^"?([^",]+)"?,(\d+),(\d+)/);
  if (!match) return null;
  return { url: match[1], clicks: Number(match[2]), impressions: Number(match[3]) };
}

function pathname(url: string): string {
  try {
    const p = new URL(url).pathname;
    return p.length > 1 && p.endsWith("/") ? p.slice(0, -1) : p || "/";
  } catch {
    return url;
  }
}

const rows = lines.map(parseRow).filter((r): r is Row => r != null && r.impressions > 0);

const wouldNoindex = rows
  .filter((r) => !shouldIndex(pathname(r.url)))
  .sort((a, b) => b.impressions - a.impressions);

console.log("withImpressions", rows.length);
console.log("wouldNoindexWithImpressions", wouldNoindex.length);
for (const r of wouldNoindex) {
  console.log(`${r.impressions}\t${pathname(r.url)}`);
}

const dayCities = new Set<string>();
const impressionCities = new Set<string>();
for (const r of rows) {
  const p = pathname(r.url);
  const m = p.match(/^\/panchang\/(?:choghadiya\/)?([a-z0-9-]+)(?:\/(yesterday|tomorrow))?$/);
  if (!m) continue;
  if (["cities", "rahu-kaal", "abhijit-muhurta", "choghadiya"].includes(m[1])) continue;
  impressionCities.add(m[1]);
  if (m[2]) dayCities.add(m[1]);
}
console.log("\nimpressionCities", Array.from(impressionCities).sort().join(", "));
console.log("dayVariantCities", Array.from(dayCities).sort().join(", "));
