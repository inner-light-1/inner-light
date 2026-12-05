// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/** Minimum unique-word floors for indexability and Phase 5 guardrails. */
export const WORD_COUNT_FLOORS = {
  blog: 800,
  learn: 800,
  nakshatra: 600,
  compatibility: 200,
  /** City-depth prose words (timezone through FAQ), not unique-token count. */
  panchangCity: 350,
  signGuide: 1200,
} as const;
