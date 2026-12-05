// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { ReactNode } from "react";

import type { AstroTone } from "@/shared/i18n/labels";
import { resolveLabel } from "@/shared/i18n/labels";

import { ZodiacSignGlyph, zodiacSignPath } from "@/features/chart/components/ZodiacSignGlyph";

type ToneClasses = {
  bg: string;
  fg: string;
  fill: string;
  fillOn: string;
};

const TONES: Record<AstroTone, ToneClasses> = {
  primary: {
    bg: "bg-primary",
    fg: "text-on-primary",
    fill: "fill-primary",
    fillOn: "fill-on-primary",
  },
  "primary-container": {
    bg: "bg-primary-container",
    fg: "text-on-primary-container",
    fill: "fill-primary-container",
    fillOn: "fill-on-primary-container",
  },
  "primary-fixed-dim": {
    bg: "bg-primary-fixed-dim",
    fg: "text-on-primary-fixed",
    fill: "fill-primary-fixed-dim",
    fillOn: "fill-on-primary-fixed",
  },
  secondary: {
    bg: "bg-secondary",
    fg: "text-on-secondary",
    fill: "fill-secondary",
    fillOn: "fill-on-secondary",
  },
  "secondary-container": {
    bg: "bg-secondary-container",
    fg: "text-on-secondary-container",
    fill: "fill-secondary-container",
    fillOn: "fill-on-secondary-container",
  },
  "secondary-fixed-dim": {
    bg: "bg-secondary-fixed-dim",
    fg: "text-on-secondary-fixed",
    fill: "fill-secondary-fixed-dim",
    fillOn: "fill-on-secondary-fixed",
  },
  tertiary: {
    bg: "bg-tertiary",
    fg: "text-on-tertiary",
    fill: "fill-tertiary",
    fillOn: "fill-on-tertiary",
  },
  "tertiary-container": {
    bg: "bg-tertiary-container",
    fg: "text-on-tertiary-container",
    fill: "fill-tertiary-container",
    fillOn: "fill-on-tertiary-container",
  },
  "tertiary-fixed-dim": {
    bg: "bg-tertiary-fixed-dim",
    fg: "text-on-tertiary-fixed",
    fill: "fill-tertiary-fixed-dim",
    fillOn: "fill-on-tertiary-fixed",
  },
  error: {
    bg: "bg-error",
    fg: "text-on-error",
    fill: "fill-error",
    fillOn: "fill-on-error",
  },
  outline: {
    bg: "bg-outline",
    fg: "text-on-primary",
    fill: "fill-outline",
    fillOn: "fill-on-primary",
  },
  "inverse-surface": {
    bg: "bg-inverse-surface",
    fg: "text-inverse-on-surface",
    fill: "fill-inverse-surface",
    fillOn: "fill-inverse-on-surface",
  },
  "on-secondary-fixed-variant": {
    bg: "bg-on-secondary-fixed-variant",
    fg: "text-on-secondary",
    fill: "fill-on-secondary-fixed-variant",
    fillOn: "fill-on-secondary",
  },
  "planet-mercury": {
    bg: "bg-planet-mercury",
    fg: "text-on-planet-mercury",
    fill: "fill-planet-mercury",
    fillOn: "fill-on-planet-mercury",
  },
};

/** Shared circular badge scale: footer → card → header. */
const SIZE_PX = { sm: 20, md: 24, lg: 32 } as const;
const SIZE_CLASS = { sm: "h-5 w-5", md: "h-6 w-6", lg: "h-8 w-8" } as const;
const GLYPH_CLASS = { sm: "text-label-sm", md: "text-body-sm", lg: "text-body-md" } as const;
const GLYPH_SIZE = { sm: "11", md: "12", lg: "13" } as const;
const SIGN_GLYPH_CLASS = { sm: "h-3 w-3", md: "h-3.5 w-3.5", lg: "h-5 w-5" } as const;

export type AstroIconSize = keyof typeof SIZE_PX;

/** Semantic roles for MarkIcon / ToneBadge across headers, cards, and footer. */
export const MARK_ICON_SIZE = {
  footer: "sm",
  card: "md",
  header: "lg",
} as const satisfies Record<"footer" | "card" | "header", AstroIconSize>;

export type MarkIconRole = keyof typeof MARK_ICON_SIZE;

/** Circular token-colored badge used by planet/sign glyphs and tool marks. */
export function ToneBadge({
  tone,
  size = "md",
  label,
  children,
  className,
}: {
  tone: AstroTone;
  size?: AstroIconSize;
  label?: string;
  children: ReactNode;
  className?: string;
}) {
  const resolved = TONES[tone];
  return (
    <span
      title={label}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={`inline-flex shrink-0 items-center justify-center rounded-full ${SIZE_CLASS[size]} ${resolved.bg} ${resolved.fg} ${className ?? ""}`}
    >
      {children}
    </span>
  );
}

type AstroIconProps = {
  kind: "planet" | "sign";
  value: string;
  size?: AstroIconSize;
  /** Center point when nested inside a parent SVG (chart house labels). */
  x?: number;
  y?: number;
  className?: string;
};

const PLANET_ICON_VALUE: Record<string, string> = {
  true_node: "Rahu",
  north_node: "Rahu",
  south_node: "Ketu",
};

function mark(kind: "planet" | "sign", value: string) {
  const aliased =
    kind === "planet" ? PLANET_ICON_VALUE[value.trim().toLowerCase().replace(/[\s-]+/g, "_")] ?? value : value;
  const entry = resolveLabel(kind, aliased);
  if (!entry?.glyph || !entry.color) return null;
  const tone = TONES[entry.color];
  if (!tone) return null;
  return { glyph: entry.glyph, english: entry.english, tone, kind };
}

/**
 * Circular planet / rashi glyph. Signs use the shared stroke SVG set; planets keep glyphs.
 */
export function AstroIcon({ kind, value, size = "md", x, y, className }: AstroIconProps) {
  const resolved = mark(kind, value);
  if (!resolved) return null;

  const px = SIZE_PX[size];
  const nested = x != null && y != null;
  const signPath = kind === "sign" ? zodiacSignPath(resolved.english) : null;

  if (nested) {
    return (
      <svg
        x={x - px / 2}
        y={y - px / 2}
        width={px}
        height={px}
        viewBox="0 0 24 24"
        className={className}
        overflow="visible"
        aria-hidden
      >
        <title>{resolved.english}</title>
        <circle cx="12" cy="12" r="12" className={resolved.tone.fill} />
        {signPath ? (
          <g className={resolved.tone.fg}>
            <path
              d={signPath}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        ) : (
          <text
            x="12"
            y="12"
            textAnchor="middle"
            dominantBaseline="middle"
            className={`font-sans ${resolved.tone.fillOn}`}
            fontSize={GLYPH_SIZE[size]}
            fontWeight="600"
          >
            {resolved.glyph}
          </text>
        )}
      </svg>
    );
  }

  return (
    <span
      title={resolved.english}
      role="img"
      aria-label={resolved.english}
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-sans leading-none ${SIZE_CLASS[size]} ${GLYPH_CLASS[size]} ${resolved.tone.bg} ${resolved.tone.fg} ${className ?? ""}`}
    >
      {signPath ? (
        <ZodiacSignGlyph name={resolved.english} className={SIGN_GLYPH_CLASS[size]} />
      ) : (
        resolved.glyph
      )}
    </span>
  );
}
