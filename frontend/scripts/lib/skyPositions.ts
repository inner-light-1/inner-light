// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Shared plumbing for the preview scripts. `.env.local` is parsed here because
 * tsx does not load Next's env files.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { REFERENCE_SKY_PLACE, REFERENCE_SKY_TIME } from "@/features/sky/lib/today";
import type { PlanetaryPositions } from "@/shared/api/types";

const POSITIONS_PATH = "/api/v1/astrology/western/positions";

export function apiBaseUrl(): string {
  const fromEnv = process.env.INNER_LIGHT_API_BASE_URL?.trim();
  if (fromEnv) return fromEnv.replace(/\/$/, "");
  const envFile = readFileSync(resolve(process.cwd(), ".env.local"), "utf8");
  const match = envFile.match(/^INNER_LIGHT_API_BASE_URL=(.+)$/m);
  if (!match) {
    throw new Error("INNER_LIGHT_API_BASE_URL is not set in the environment or .env.local");
  }
  return match[1].trim().replace(/\/$/, "");
}

export async function fetchPositions(base: string, date: string): Promise<PlanetaryPositions> {
  const response = await fetch(`${base}${POSITIONS_PATH}`, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({
      birth_date: date,
      birth_time: REFERENCE_SKY_TIME,
      place: REFERENCE_SKY_PLACE,
    }),
  });
  if (!response.ok) {
    throw new Error(`positions ${date} failed: ${response.status} ${response.statusText}`);
  }
  return (await response.json()) as PlanetaryPositions;
}

export function requireIsoDate(value: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error(`expected a YYYY-MM-DD date, got "${value}"`);
  }
  return value;
}
