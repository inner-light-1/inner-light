// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Preview the horoscope "general" overview line for all 12 signs before shipping copy.
 *
 *   npm run preview:horoscopes            # today (UTC)
 *   npm run preview:horoscopes 2026-12-25 # a specific date
 *
 * Reads real positions from INNER_LIGHT_API_BASE_URL. Env loading (.env.local)
 * and the positions fetch live in lib/skyPositions.ts (tsx does not load Next's
 * env files). Exits non-zero if two signs produce the same overview string, or
 * if a {{when}} token survives rendering.
 */

import { TROPICAL_SIGN_SLUGS } from "@/features/daily/signSlugs";
import { shiftUtcDate, type TimeFrame } from "@/features/horoscope/dates";
import { lineForSignal } from "@/features/horoscope/prose";
import { buildDailyReading } from "@/features/horoscope/reading";
import type { HoroscopeSignal } from "@/features/horoscope/types";
import { formatSkyDate, todayUtcDate } from "@/features/sky/lib/today";

import { apiBaseUrl, fetchPositions, requireIsoDate } from "./lib/skyPositions";

const FRAMES: TimeFrame[] = ["today", "yesterday", "tomorrow", "this week", "this month"];
const SPOT_CHECK_HOUSES = [1, 4, 12];
const SALT_SWEEP = 400;

function generalSignal(house: number, salt: number): HoroscopeSignal {
  return {
    theme: "self",
    category: "general",
    strength: 4,
    planets: ["Jupiter"],
    planetKey: "jupiter",
    house,
    reason: `jupiter:${house}`,
    seed: `general:jupiter:${house}:salt${salt}`,
    interpretation: "",
  };
}

/** Same salt renders the same template in every frame, so a diff proves substitution. */
function frameSpotCheck(): string[] {
  const failures: string[] = [];
  for (const house of SPOT_CHECK_HOUSES) {
    let shown = false;
    for (let salt = 0; salt < SALT_SWEEP; salt += 1) {
      const signal = generalSignal(house, salt);
      const rendered = FRAMES.map((frame) => lineForSignal(signal, frame, `spot|${salt}`));
      rendered.forEach((text, index) => {
        if (text.includes("{{")) {
          failures.push(`house ${house} / ${FRAMES[index]} kept a token: ${text}`);
        }
      });
      if (shown || new Set(rendered).size === 1) continue;
      console.log(`\nhouse ${house}`);
      rendered.forEach((text, index) => {
        console.log(`  ${FRAMES[index].padEnd(10)} ${text}`);
      });
      shown = true;
    }
    if (!shown) {
      failures.push(`house ${house} never varied across frames — no {{when}} token in its bank`);
    }
  }
  return failures;
}

async function main(): Promise<void> {
  const date = requireIsoDate(process.argv[2] ?? todayUtcDate());
  const base = apiBaseUrl();
  const [positions, previous] = await Promise.all([
    fetchPositions(base, date),
    fetchPositions(base, shiftUtcDate(date, -1)),
  ]);

  const label = formatSkyDate(date);
  console.log(`\nGENERAL OVERVIEW — ${label} (${date}), positions from ${base}\n`);

  const overviews: string[] = [];
  for (const slug of TROPICAL_SIGN_SLUGS) {
    const reading = buildDailyReading(slug, date, "today", label, positions, previous);
    const signal = reading.signals.general;
    console.log(`${slug.padEnd(11)} h${String(signal?.house ?? 0).padEnd(3)} ${reading.general}\n`);
    overviews.push(reading.general);
  }

  const failures: string[] = [];
  const unique = new Set(overviews);
  console.log(`distinct overview strings: ${unique.size} / ${overviews.length}`);
  if (unique.size !== overviews.length) {
    for (const text of Array.from(unique)) {
      const count = overviews.filter((item) => item === text).length;
      if (count > 1) failures.push(`${count} signs share an overview: ${text}`);
    }
  }

  console.log("\n{{when}} SUBSTITUTION SPOT CHECK");
  failures.push(...frameSpotCheck());

  if (failures.length > 0) {
    console.error(`\nFAILED\n${failures.map((line) => `  - ${line}`).join("\n")}`);
    process.exitCode = 1;
    return;
  }
  console.log("\nOK — 12 distinct overviews, no unresolved tokens.");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
