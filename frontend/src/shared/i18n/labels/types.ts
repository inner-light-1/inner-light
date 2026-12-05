// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/** Background token for circular planet/rashi icons. Hex lives in tailwind.config.ts. */
export type AstroTone =
  | "primary"
  | "primary-container"
  | "primary-fixed-dim"
  | "secondary"
  | "secondary-container"
  | "secondary-fixed-dim"
  | "tertiary"
  | "tertiary-container"
  | "tertiary-fixed-dim"
  | "error"
  | "outline"
  | "inverse-surface"
  | "on-secondary-fixed-variant"
  | "planet-mercury";

export type TermEntry = {
  devanagari: string;
  transliteration: string;
  sanskritDisplay: string;
  english: string;
  glyph?: string;
  color?: AstroTone;
};

export type LabelKind =
  | "sign"
  | "nakshatra"
  | "planet"
  | "term"
  | "tithi"
  | "yoga"
  | "karana"
  | "vaara"
  | "choghadiya";
