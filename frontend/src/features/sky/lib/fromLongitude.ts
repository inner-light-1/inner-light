// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { NAKSHATRA_KEYS, SIGN_KEYS, type NakshatraKey, type SignKey } from "@/shared/i18n/labels";

function wrap360(longitude: number): number {
  return ((longitude % 360) + 360) % 360;
}

export function signFromSidereal(longitude: number): SignKey {
  const wrapped = wrap360(longitude);
  return SIGN_KEYS[Math.floor(wrapped / 30) % 12];
}

export function nakshatraFromSidereal(longitude: number): { key: NakshatraKey; pada: number } {
  const wrapped = wrap360(longitude);
  const span = 360 / 27;
  const index = Math.min(26, Math.floor(wrapped / span));
  const within = wrapped - index * span;
  const pada = Math.min(4, Math.floor(within / (span / 4)) + 1);
  return { key: NAKSHATRA_KEYS[index], pada };
}

export function degreeInSign(longitude: number): number {
  return wrap360(longitude) % 30;
}
