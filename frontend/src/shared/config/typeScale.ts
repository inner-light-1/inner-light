// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Fluid px size: `laptop` at 1280px, `desktop` at 1920px, never below `floor`.
 * Viewport range is laptop → large monitor. Spacing tokens stay in rem
 * and do not follow this.
 *
 * `floor` is the mobile readability contract. Preferred value at phone
 * widths sits below laptop, so clamp() resolves to floor on every
 * handset. Body must not render below 15px / 14px; labels not below 12px.
 */
export function fluidSize(laptop: number, desktop: number, floor: number): string {
  const minVp = 1280;
  const maxVp = 1920;
  const slope = (desktop - laptop) / (maxVp - minVp);
  const interceptRem = (laptop - slope * minVp) / 16;
  const vw = slope * 100;
  const round = (value: number) => Number(value.toFixed(4));
  return `clamp(${round(floor / 16)}rem, ${round(interceptRem)}rem + ${round(vw)}vw, ${round(desktop / 16)}rem)`;
}

export function fluidToken(token: { laptop: number; desktop: number; floor: number }): string {
  return fluidSize(token.laptop, token.desktop, token.floor);
}

/** Same clamp as CSS, evaluated at a viewport width. */
export function clampedPx(laptop: number, desktop: number, floor: number, viewportPx: number): number {
  const minVp = 1280;
  const maxVp = 1920;
  const slope = (desktop - laptop) / (maxVp - minVp);
  const preferred = laptop - slope * minVp + slope * viewportPx;
  return Math.min(desktop, Math.max(floor, preferred));
}

export function clampedTokenPx(
  token: { laptop: number; desktop: number; floor: number },
  viewportPx: number,
): number {
  return clampedPx(token.laptop, token.desktop, token.floor, viewportPx);
}

/** laptop / desktop / floor in CSS px. */
export const TYPE_SCALE_PX = {
  displayLg: { laptop: 48, desktop: 56, floor: 34 },
  headlineMd: { laptop: 24, desktop: 28, floor: 20 },
  headlineSm: { laptop: 19, desktop: 22, floor: 17 },
  titleLg: { laptop: 22, desktop: 26, floor: 18 },
  bodyMd: { laptop: 15, desktop: 16, floor: 15 },
  bodySm: { laptop: 14, desktop: 15, floor: 14 },
  labelSm: { laptop: 12, desktop: 13, floor: 12 },
} as const;
