// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/** Format an ISO UTC instant as HH:MM UTC (24-hour). */
export function formatUtcHm(isoUtc: string): string {
  const date = new Date(isoUtc);
  const hour = String(date.getUTCHours()).padStart(2, "0");
  const minute = String(date.getUTCMinutes()).padStart(2, "0");
  return `${hour}:${minute}`;
}

/** Format an ISO UTC instant in US Eastern (America/New_York), 12-hour clock. */
export function formatUsEasternHm(isoUtc: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(isoUtc));
}
