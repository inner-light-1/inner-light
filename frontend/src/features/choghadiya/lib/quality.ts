// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

export type ChoghadiyaQuality = "favorable" | "caution" | "neutral";

const FAVORABLE = new Set(["amrit", "shubh", "labh"]);
const CAUTION = new Set(["rog", "kaal", "udveg"]);

export function choghadiyaQuality(name: string): ChoghadiyaQuality {
  const key = name.trim().toLowerCase();
  if (FAVORABLE.has(key)) return "favorable";
  if (CAUTION.has(key)) return "caution";
  return "neutral";
}

export function qualityLabel(quality: ChoghadiyaQuality): string {
  if (quality === "favorable") return "Favorable";
  if (quality === "caution") return "Caution";
  return "Neutral";
}

/** Muted token classes for name chips and ribbon segments. */
export function qualitySurfaceClass(quality: ChoghadiyaQuality): string {
  if (quality === "favorable") return "bg-planet-mercury/15 text-planet-mercury";
  if (quality === "caution") return "bg-error-container text-on-error-container";
  return "bg-secondary-container text-on-secondary-container";
}

export function qualityRowClass(quality: ChoghadiyaQuality, current: boolean): string {
  // Always reserve the 4px accent so the live "now" highlight cannot shift layout.
  const accent = !current
    ? "border-l-transparent"
    : quality === "favorable"
      ? "border-l-planet-mercury"
      : quality === "caution"
        ? "border-l-error"
        : "border-l-secondary";
  return `border-l-4 ${accent}${current ? " bg-surface-container-low" : ""}`;
}

export const QUALITY_LEGEND: { name: string; quality: ChoghadiyaQuality }[] = [
  { name: "Amrit", quality: "favorable" },
  { name: "Shubh", quality: "favorable" },
  { name: "Labh", quality: "favorable" },
  { name: "Chal", quality: "neutral" },
  { name: "Rog", quality: "caution" },
  { name: "Kaal", quality: "caution" },
  { name: "Udveg", quality: "caution" },
];

export const PERIOD_SENSE: Record<string, string> = {
  amrit: "The most favorable watch for beginning auspicious work.",
  shubh: "Favorable, especially for ceremonies and settled beginnings.",
  labh: "Gain and beneficial errands.",
  chal: "A mixed or movable watch, used for travel and ordinary movement.",
  rog: "A poor time to begin; associated with illness and strain.",
  kaal: "Inauspicious for new undertakings.",
  udveg: "Agitation or conflict; avoided for beginnings.",
};
