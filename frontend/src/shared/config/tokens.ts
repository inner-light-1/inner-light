// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Named design-token keys. Components use Tailwind classes such as
 * `bg-primary` / `text-on-surface`. Never paste a hex literal in UI code —
 * change the palette in `tailwind.config.ts` only.
 */
export const tokens = {
  color: {
    primary: "primary",
    onPrimary: "on-primary",
    primaryContainer: "primary-container",
    onPrimaryContainer: "on-primary-container",
    secondary: "secondary",
    onSecondary: "on-secondary",
    secondaryContainer: "secondary-container",
    onSecondaryContainer: "on-secondary-container",
    tertiary: "tertiary",
    onTertiary: "on-tertiary",
    tertiaryContainer: "tertiary-container",
    onTertiaryContainer: "on-tertiary-container",
    error: "error",
    onError: "on-error",
    errorContainer: "error-container",
    onErrorContainer: "on-error-container",
    background: "background",
    onBackground: "on-background",
    surface: "surface",
    onSurface: "on-surface",
    onSurfaceVariant: "on-surface-variant",
    surfaceTint: "surface-tint",
    surfaceVariant: "surface-variant",
    surfaceDim: "surface-dim",
    surfaceBright: "surface-bright",
    surfaceContainerLowest: "surface-container-lowest",
    surfaceContainerLow: "surface-container-low",
    surfaceContainer: "surface-container",
    surfaceContainerHigh: "surface-container-high",
    surfaceContainerHighest: "surface-container-highest",
    outline: "outline",
    outlineVariant: "outline-variant",
    planetMercury: "planet-mercury",
    onPlanetMercury: "on-planet-mercury",
  },
  font: {
    sans: "sans",
    serif: "serif",
    mono: "mono",
  },
  /** Class names for the fluid type scale in tailwind.config.ts. */
  type: {
    displayLg: "display-lg",
    headlineMd: "headline-md",
    headlineSm: "headline-sm",
    titleLg: "title-lg",
    bodyMd: "body-md",
    bodySm: "body-sm",
    labelSm: "label-sm",
  },
  ad: {
    leaderboard: { width: 728, height: 90 },
    mediumRectangle: { width: 300, height: 250 },
  },
} as const;
