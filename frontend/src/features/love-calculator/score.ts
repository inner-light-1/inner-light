// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

export type LoveBand = "low" | "mixed" | "steady" | "bright" | "spark";

export type LoveResult = {
  nameA: string;
  nameB: string;
  percent: number;
  spark: number;
  ease: number;
  luck: number;
  band: LoveBand;
  headline: string;
  blurb: string;
};

function normalizeName(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

function keyPair(a: string, b: string): [string, string] {
  const left = a.toLowerCase();
  const right = b.toLowerCase();
  return left <= right ? [left, right] : [right, left];
}

/** FNV-1a over a UTF-16 code-unit string. */
function fnv1a(value: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

function pct(hash: number, shift: number): number {
  return (hash >>> shift) % 101;
}

function bandFor(percent: number): LoveBand {
  if (percent >= 85) return "spark";
  if (percent >= 68) return "bright";
  if (percent >= 48) return "steady";
  if (percent >= 28) return "mixed";
  return "low";
}

function copyFor(a: string, b: string, percent: number, band: LoveBand): { headline: string; blurb: string } {
  switch (band) {
    case "spark":
      return {
        headline: `${percent}% — a loud yes`,
        blurb: `${a} and ${b} hash to a high score. In this game that means fireworks: fun, a little reckless, and not to be confused with a birth chart.`,
      };
    case "bright":
      return {
        headline: `${percent}% — easy to root for`,
        blurb: `${a} and ${b} land in the bright band. The numbers like this pairing. Real life still gets a vote.`,
      };
    case "steady":
      return {
        headline: `${percent}% — a workable orbit`,
        blurb: `${a} and ${b} sit in the middle of the meter. Not a prophecy — more like a green light to keep talking.`,
      };
    case "mixed":
      return {
        headline: `${percent}% — spice and static`,
        blurb: `${a} and ${b} produce mixed weather in this toy calculator. Chemistry and friction can share a room.`,
      };
    default:
      return {
        headline: `${percent}% — a slow burn, or a miss`,
        blurb: `${a} and ${b} scored on the low side. That is entertainment math, not a verdict. The serious tools are sun-sign compatibility and synastry.`,
      };
  }
}

export function parseNames(rawA: string, rawB: string): { nameA: string; nameB: string } | null {
  const nameA = normalizeName(rawA);
  const nameB = normalizeName(rawB);
  if (!nameA || !nameB) return null;
  return { nameA, nameB };
}

/** Deterministic, order-independent 0–100 score from two names. No I/O. */
export function calculateLove(rawA: string, rawB: string): LoveResult | null {
  const parsed = parseNames(rawA, rawB);
  if (!parsed) return null;
  const { nameA, nameB } = parsed;
  const [left, right] = keyPair(nameA, nameB);
  const hash = fnv1a(`${left}\u0000${right}`);
  const percent = pct(hash, 0);
  const spark = pct(hash, 5);
  const ease = pct(hash, 11);
  const luck = pct(hash, 17);
  const band = bandFor(percent);
  const { headline, blurb } = copyFor(nameA, nameB, percent, band);
  return { nameA, nameB, percent, spark, ease, luck, band, headline, blurb };
}

export function formatShareText(result: LoveResult, pageUrl: string): string {
  return `${result.nameA} + ${result.nameB} scored ${result.percent}% on the Inner Light Love Calculator (entertainment only). Spark ${result.spark} · Ease ${result.ease} · Luck ${result.luck}. ${pageUrl}`;
}
