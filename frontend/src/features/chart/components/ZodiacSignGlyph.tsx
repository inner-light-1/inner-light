// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { CSSProperties } from "react";

/**
 * One-stroke-weight SVG zodiac marks. Replaces Unicode ♈…♓ so fonts and
 * emoji substitution cannot change the page look.
 */
const PATHS: Record<string, string> = {
  Aries: "M5 19c2-6 4-12 7-12s5 6 7 12M8.5 12.5h7",
  Taurus: "M7 9a5 5 0 0 0 10 0M7 9c0-2.5 2-4.5 5-4.5S17 6.5 17 9M9.5 5.5c0-1.5 1-2.5 2.5-2.5s2.5 1 2.5 2.5",
  Gemini: "M8 4v16M16 4v16M8 8h8M8 16h8",
  Cancer: "M7 10a3 3 0 1 0 0.01 0M17 14a3 3 0 1 0 0.01 0M10 10c2 0 4 1.5 4 4",
  Leo: "M9 16c0 2 1.5 3.5 3.5 3.5S16 18 16 16c0-3-2-4-2-7a3 3 0 1 0-6 0c0 1.5.5 2.5 1.5 3.5",
  Virgo: "M7 5v11c0 2 1.2 3.5 3 3.5S13 18 13 16V5M13 16c0 2 1.2 3.5 3 3.5S19 18 19 16V9M16 19l3 2",
  Libra: "M5 16h14M7 16a5 5 0 0 1 10 0M12 6v5",
  Scorpio: "M6 5v11c0 2 1.2 3.5 3 3.5S12 18 12 16V5M12 16c0 2 1.2 3.5 3 3.5S18 18 18 16V9M16.5 18.5l3 2.5M19.5 18.5h-1",
  Sagittarius: "M7 17L17 7M12 7h5v5M9 11l4 4",
  Capricorn: "M7 5v10c0 2.5 1.5 4 3.5 4S14 17.5 14 15c0-2 2-3 4-2.5M14 9c0-2 1.5-3.5 3.5-3.5",
  Aquarius: "M4 10l2.5-2 2.5 2 2.5-2 2.5 2 2.5-2 2.5 2M4 16l2.5-2 2.5 2 2.5-2 2.5 2 2.5-2 2.5 2",
  Pisces: "M6 5c3 3.5 3 10.5 0 14M18 5c-3 3.5-3 10.5 0 14M7 12h10",
};

type ZodiacSignGlyphProps = {
  /** English sign name (Aries…Pisces). */
  name: string;
  className?: string;
  style?: CSSProperties;
  title?: string;
};

export function ZodiacSignGlyph({ name, className, style, title }: ZodiacSignGlyphProps) {
  const d = PATHS[name];
  if (!d) return null;
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      style={style}
      fill="none"
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
      aria-label={title}
    >
      {title ? <title>{title}</title> : null}
      <path
        d={d}
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function hasZodiacSignGlyph(name: string): boolean {
  return Boolean(PATHS[name]);
}

/** Path `d` for nested SVG chart labels (same stroke weight as the glyph). */
export function zodiacSignPath(name: string): string | null {
  return PATHS[name] ?? null;
}
