// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Preview the short-form punchlines for all 12 signs before they reach n8n.
 *
 *   npm run preview:social            # today (UTC)
 *   npm run preview:social 2026-12-25 # a specific date
 *
 * Prints the exact `shortForm` strings `GET /api/internal/social-feed` would
 * return, next to the winning signal each one was drawn from.
 *
 * Exits non-zero if a field came back null (a gap in SHORT_COPY), if a
 * {{when}} token leaked into a short line, or if a category collapses to a
 * single line for all 12 signs.
 *
 * Duplicates alone are NOT a failure: the bank is keyed by (category, planet)
 * with 5 variants, so on a day when one planet wins a category for more than
 * 5 signs, 12 distinct lines do not exist. The counts are reported so the
 * spread stays visible.
 */

import { TROPICAL_SIGN_SLUGS } from "@/features/daily/signSlugs";
import { shiftUtcDate } from "@/features/horoscope/dates";
import { buildDailyReading } from "@/features/horoscope/reading";
import { buildSocialFeed } from "@/features/horoscope/socialFeed";
import type { HoroscopeCategory } from "@/features/horoscope/types";
import { formatSkyDate, todayUtcDate } from "@/features/sky/lib/today";

import { apiBaseUrl, fetchPositions, requireIsoDate } from "./lib/skyPositions";

const CATEGORIES: HoroscopeCategory[] = ["general", "love", "career", "money", "health"];

async function main(): Promise<void> {
  const date = requireIsoDate(process.argv[2] ?? todayUtcDate());
  const base = apiBaseUrl();
  const [positions, previous] = await Promise.all([
    fetchPositions(base, date),
    fetchPositions(base, shiftUtcDate(date, -1)),
  ]);

  const label = formatSkyDate(date);
  const feed = buildSocialFeed(date, positions, previous);
  const readings = TROPICAL_SIGN_SLUGS.map((slug) =>
    buildDailyReading(slug, date, "today", label, positions, previous),
  );
  console.log(`\nSHORT FORM — ${label} (${date}), positions from ${base}`);

  const failures: string[] = [];
  for (const category of CATEGORIES) {
    console.log(`\n${category.toUpperCase()}`);
    const lines: string[] = [];
    TROPICAL_SIGN_SLUGS.forEach((slug, index) => {
      const signal = readings[index].signals[category];
      const line = feed.signs[slug].shortForm[category];
      const planet = signal?.planetKey ?? "none";
      console.log(
        `  ${slug.padEnd(11)} ${planet.padEnd(8)} h${String(signal?.house ?? 0).padEnd(3)} ${line ?? "NULL"}`,
      );
      if (line == null) {
        failures.push(`${category}/${slug}: null short line (planet ${planet})`);
        return;
      }
      if (line.includes("{{")) failures.push(`${category}/${slug} kept a token: ${line}`);
      lines.push(line);
    });
    const distinct = new Set(lines);
    console.log(`  distinct: ${distinct.size} / ${lines.length}`);
    for (const text of Array.from(distinct)) {
      const count = lines.filter((item) => item === text).length;
      if (count > 1) console.log(`    x${count} ${text}`);
    }
    if (lines.length > 1 && distinct.size === 1) {
      failures.push(`${category}: all ${lines.length} signs share one line: ${lines[0]}`);
    }
  }

  if (failures.length > 0) {
    console.error(`\nFAILED\n${failures.map((line) => `  - ${line}`).join("\n")}`);
    process.exitCode = 1;
    return;
  }
  console.log("\nOK — every sign has a short line for all 5 categories, no unresolved tokens.");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
