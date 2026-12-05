// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/** Degree within a 30° sign. Prefers the API `degree` field when it is already 0–30. */
export function degreeWithinSign(longitude: number, degree?: number | null): number {
  if (degree != null && Number.isFinite(degree) && degree >= 0 && degree < 30) {
    return degree;
  }
  return ((longitude % 30) + 30) % 30;
}

export function formatDms(degreeInSign: number): string {
  const wrapped = ((degreeInSign % 30) + 30) % 30;
  const deg = Math.floor(wrapped);
  const minutesFloat = (wrapped - deg) * 60;
  const minutes = Math.min(59, Math.floor(minutesFloat));
  return `${deg}°${String(minutes).padStart(2, "0")}′`;
}

/** Prokerala-style degree-in-sign, e.g. `23° 21′`. */
export function formatDegreeInSign(degreeInSign: number): string {
  const wrapped = ((degreeInSign % 30) + 30) % 30;
  const deg = Math.floor(wrapped);
  const minutesFloat = (wrapped - deg) * 60;
  const minutes = Math.min(59, Math.floor(minutesFloat));
  return `${deg}° ${String(minutes).padStart(2, "0")}′`;
}

export function formatAbsoluteDms(value: number): string {
  const sign = value < 0 ? "−" : "";
  const absolute = Math.abs(value);
  const deg = Math.floor(absolute);
  const minutesFloat = (absolute - deg) * 60;
  const minutes = Math.min(59, Math.floor(minutesFloat));
  const seconds = Math.min(59, Math.floor((minutesFloat - minutes) * 60));
  return `${sign}${deg}° ${String(minutes).padStart(2, "0")}′ ${String(seconds).padStart(2, "0")}″`;
}

export function formatLongitude(longitude: number): string {
  const wrapped = ((longitude % 360) + 360) % 360;
  const signDeg = Math.floor(wrapped);
  const minutesFloat = (wrapped - signDeg) * 60;
  const minutes = Math.min(59, Math.floor(minutesFloat));
  const seconds = Math.min(59, Math.floor((minutesFloat - minutes) * 60));
  return `${signDeg}° ${String(minutes).padStart(2, "0")}′ ${String(seconds).padStart(2, "0")}″`;
}
