// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { composeReading, skyFixture } from "@/lib/horoscope/compose";
import { splitSentences } from "@/lib/horoscope/sentences";
import { HOROSCOPE_SIGN_SLUGS } from "@/lib/horoscope/types";

/** Interpretive bank sentences shown above the sky-math fold. */
function pageSentences(sign: (typeof HOROSCOPE_SIGN_SLUGS)[number], date: string): string[] {
  const reading = composeReading(
    sign,
    date,
    skyFixture({
      moonSign: "virgo",
      sunSign: "scorpio",
      sunLongitude: 220.5,
      moonLongitude: 164.2,
      mercuryRetrograde: true,
      venusRetrograde: true,
      planets: {
        sun: 220.5,
        moon: 164.2,
        mercury: 205,
        venus: 215,
        mars: 42,
        jupiter: 98,
        saturn: 318,
      },
    }),
  );
  // p1/p2 are the unique interpretive lead; area cards may share short health lines in the bank.
  const blobs = [reading.paragraph, reading.paragraph2];
  return blobs
    .flatMap((text) => splitSentences(text))
    .map((s) => s.trim())
    .filter((s) => s.length > 20);
}

/** |A∩B| / mean(|A|,|B|) — fails above 40% for any pair. */
function avgSharedRatio(a: string[], b: string[]): number {
  const A = new Set(a);
  const B = new Set(b);
  let shared = 0;
  Array.from(A).forEach((s) => {
    if (B.has(s)) shared += 1;
  });
  const mean = (A.size + B.size) / 2;
  return mean === 0 ? 0 : shared / mean;
}

describe("daily horoscope diversity", () => {
  it("keeps max avg-shared sentence ratio between any two signs at or below 40%", () => {
    const date = "2026-11-03";
    const bySign = Object.fromEntries(
      HOROSCOPE_SIGN_SLUGS.map((sign) => [sign, pageSentences(sign, date)]),
    ) as Record<(typeof HOROSCOPE_SIGN_SLUGS)[number], string[]>;

    let maxRatio = 0;
    let maxPair = "";
    for (let i = 0; i < HOROSCOPE_SIGN_SLUGS.length; i += 1) {
      for (let j = i + 1; j < HOROSCOPE_SIGN_SLUGS.length; j += 1) {
        const a = HOROSCOPE_SIGN_SLUGS[i];
        const b = HOROSCOPE_SIGN_SLUGS[j];
        const ratio = avgSharedRatio(bySign[a], bySign[b]);
        if (ratio > maxRatio) {
          maxRatio = ratio;
          maxPair = `${a}/${b}`;
        }
      }
    }

    assert.ok(
      maxRatio <= 0.4,
      `shared-sentence ratio ${(maxRatio * 100).toFixed(1)}% for ${maxPair} exceeds 40%`,
    );
  });

  it("allows no interpretive bank sentence on more than two sign pages", () => {
    const date = "2026-11-03";
    const freq = new Map<string, number>();
    for (const sign of HOROSCOPE_SIGN_SLUGS) {
      Array.from(new Set(pageSentences(sign, date))).forEach((sentence) => {
        freq.set(sentence, (freq.get(sentence) ?? 0) + 1);
      });
    }
    const over = Array.from(freq.entries()).filter(([, count]) => count > 2);
    assert.equal(
      over.length,
      0,
      `sentences on >2 signs: ${over
        .slice(0, 5)
        .map(([text, count]) => `${count}× ${text.slice(0, 80)}`)
        .join(" | ")}`,
    );
  });
});
