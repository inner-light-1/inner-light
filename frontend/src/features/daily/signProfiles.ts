// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

// SAMPLE MODULE: long prose strings are placeholders in the public AGPL source.
// Production overlays the original from the private content package (src-content/).
import type { TropicalSignSlug } from "@/features/daily/signSlugs";

export type SignProfile = {
  dates: string;
  element: string;
  modality: string;
  ruler: string;
  personality: string;
  friendship: string;
  lifestyle: string;
  spirituality: string;
};

/**
 * Evergreen tropical-sign notes. Date spans are the common civil windows;
 * the Sun’s actual ingress shifts slightly each year — use the Sun Sign calculator
 * for a birth date.
 */
export const SIGN_PROFILES: Record<TropicalSignSlug, SignProfile> = {
  aries: {
    dates: "Sample copy.",
    element: "Fire",
    modality: "Cardinal",
    ruler: "Mars",
    personality:
      "Sample copy.",
    friendship:
      "Sample copy.",
    lifestyle:
      "Sample copy.",
    spirituality:
      "Sample copy.",
  },
  taurus: {
    dates: "Sample copy.",
    element: "Earth",
    modality: "Fixed",
    ruler: "Venus",
    personality:
      "Sample copy.",
    friendship:
      "Sample copy.",
    lifestyle:
      "Sample copy.",
    spirituality:
      "Sample copy.",
  },
  gemini: {
    dates: "Sample copy.",
    element: "Air",
    modality: "Mutable",
    ruler: "Mercury",
    personality:
      "Sample copy.",
    friendship:
      "Sample copy.",
    lifestyle:
      "Sample copy.",
    spirituality:
      "Sample copy.",
  },
  cancer: {
    dates: "Sample copy.",
    element: "Water",
    modality: "Cardinal",
    ruler: "Moon",
    personality:
      "Sample copy.",
    friendship:
      "Sample copy.",
    lifestyle:
      "Sample copy.",
    spirituality:
      "Sample copy.",
  },
  leo: {
    dates: "Sample copy.",
    element: "Fire",
    modality: "Fixed",
    ruler: "Sun",
    personality:
      "Sample copy.",
    friendship:
      "Sample copy.",
    lifestyle:
      "Sample copy.",
    spirituality:
      "Sample copy.",
  },
  virgo: {
    dates: "Sample copy.",
    element: "Earth",
    modality: "Mutable",
    ruler: "Mercury",
    personality:
      "Sample copy.",
    friendship:
      "Sample copy.",
    lifestyle:
      "Sample copy.",
    spirituality:
      "Sample copy.",
  },
  libra: {
    dates: "Sample copy.",
    element: "Air",
    modality: "Cardinal",
    ruler: "Venus",
    personality:
      "Sample copy.",
    friendship:
      "Sample copy.",
    lifestyle:
      "Sample copy.",
    spirituality:
      "Sample copy.",
  },
  scorpio: {
    dates: "Sample copy.",
    element: "Water",
    modality: "Fixed",
    ruler: "Sample copy.",
    personality:
      "Sample copy.",
    friendship:
      "Sample copy.",
    lifestyle:
      "Sample copy.",
    spirituality:
      "Sample copy.",
  },
  sagittarius: {
    dates: "Sample copy.",
    element: "Fire",
    modality: "Mutable",
    ruler: "Jupiter",
    personality:
      "Sample copy.",
    friendship:
      "Sample copy.",
    lifestyle:
      "Sample copy.",
    spirituality:
      "Sample copy.",
  },
  capricorn: {
    dates: "Sample copy.",
    element: "Earth",
    modality: "Cardinal",
    ruler: "Saturn",
    personality:
      "Sample copy.",
    friendship:
      "Sample copy.",
    lifestyle:
      "Sample copy.",
    spirituality:
      "Sample copy.",
  },
  aquarius: {
    dates: "Sample copy.",
    element: "Air",
    modality: "Fixed",
    ruler: "Sample copy.",
    personality:
      "Sample copy.",
    friendship:
      "Sample copy.",
    lifestyle:
      "Sample copy.",
    spirituality:
      "Sample copy.",
  },
  pisces: {
    dates: "Sample copy.",
    element: "Water",
    modality: "Mutable",
    ruler: "Sample copy.",
    personality:
      "Sample copy.",
    friendship:
      "Sample copy.",
    lifestyle:
      "Sample copy.",
    spirituality:
      "Sample copy.",
  },
};
