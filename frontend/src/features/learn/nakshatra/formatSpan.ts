// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

function formatEcliptic(degrees: number): string {
  const value = degrees >= 360 - 1e-6 ? 360 : ((degrees % 360) + 360) % 360;
  const deg = Math.floor(value);
  let minutes = Math.round((value - deg) * 60);
  if (minutes === 60) {
    return value >= 360 ? "360°00′" : `${deg + 1}°00′`;
  }
  return `${deg}°${String(minutes).padStart(2, "0")}′`;
}

export function formatNakshatraSpan(start: number, end: number): string {
  return `${formatEcliptic(start)} – ${formatEcliptic(end)}`;
}
