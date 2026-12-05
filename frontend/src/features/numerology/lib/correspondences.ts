// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { qualitySurfaceClass } from "@/features/choghadiya/lib/quality";

/**
 * Cheiro, Book of Numbers, Chapter I — same 1–9 planets the profile API
 * returns as ``ruling_planet``. Used only to pick an AstroIcon for Lo Shu digits.
 */
export const CHEIRO_DIGIT_PLANET: Record<number, string> = {
  1: "Sun",
  2: "Moon",
  3: "Jupiter",
  4: "Uranus",
  5: "Mercury",
  6: "Venus",
  7: "Neptune",
  8: "Saturn",
  9: "Mars",
};

/** Lo Shu five-phase names from the API, using existing color tokens (no new hex). */
export function elementSurfaceClass(element: string): string {
  switch (element) {
    case "Fire":
      return "bg-primary-container text-on-primary-container";
    case "Water":
      return "bg-secondary-container text-on-secondary-container";
    case "Earth":
      return "bg-tertiary-fixed text-on-tertiary-fixed";
    case "Wood":
      return "bg-planet-mercury text-on-planet-mercury";
    case "Metal":
      return "bg-secondary text-on-secondary";
    default:
      return "bg-surface-container text-secondary";
  }
}

export const FRIENDLY_PILL_CLASS = qualitySurfaceClass("favorable");
export const DISCORDANT_PILL_CLASS = qualitySurfaceClass("caution");
