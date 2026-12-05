// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Compatibility endpoints for n8n after the static-export cutover removed
 * Next.js Route Handlers under `/api/internal/*`.
 *
 * - POST /api/internal/revalidate — auth + ACK (ISR is gone; daily rebuild is
 *   GitHub Actions cron / workflow_dispatch on deploy-static).
 * - GET  /api/internal/social-feed — auth + live short/long-form for all 12 signs.
 */
import { shiftUtcDate } from "../../../src/features/horoscope/dates";
import { buildSocialFeed } from "../../../src/features/horoscope/socialFeed";
import { parseIsoDateParam } from "../../../src/shared/lib/isoDate";
import type { PlanetaryPositions } from "../../../src/shared/api/types";
import {
  REFERENCE_SKY_PLACE,
  REFERENCE_SKY_TIME,
  todayUtcDate,
} from "../../../src/features/sky/lib/today";

import { authorizeInternalRequest } from "./auth";
import type { Env } from "./env";

const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
} as const;

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
}

function unauthorized(): Response {
  return json(
    { error: { code: "unauthorized", message: "Invalid or missing x-internal-key" } },
    401,
  );
}

function apiBase(env: Env): string {
  const raw = env.INNER_LIGHT_API_BASE_URL?.trim() || "https://api.inner-light.live";
  return raw.replace(/\/$/, "");
}

async function positionsFor(env: Env, date: string): Promise<PlanetaryPositions> {
  const res = await fetch(`${apiBase(env)}/api/v1/astrology/western/positions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      birth_date: date,
      birth_time: REFERENCE_SKY_TIME,
      place: REFERENCE_SKY_PLACE,
    }),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`positions upstream ${res.status}${detail ? `: ${detail.slice(0, 200)}` : ""}`);
  }
  return (await res.json()) as PlanetaryPositions;
}

/**
 * Former ISR purge. Static export has no on-demand revalidate; pages refresh
 * when deploy-static runs (cron 00:30 UTC). Keep the contract so n8n does not 404.
 */
export async function handleRevalidate(request: Request, env: Env): Promise<Response> {
  if (request.method !== "POST") {
    return json({ error: "Method not allowed." }, 405);
  }
  if (!authorizeInternalRequest(request, env)) {
    return unauthorized();
  }

  const date = todayUtcDate();
  return json({
    revalidated: [],
    date,
    mode: "static-rebuild",
    message:
      "ISR revalidate is not available on the static export. Daily pages refresh via the deploy-static GitHub Actions workflow (cron 00:30 UTC or workflow_dispatch).",
    indexNow: { skipped: "static export — use IndexNow submit script after deploy if needed" },
  });
}

/** Fresh daily long-form and short-form readings for all 12 signs (n8n social). */
export async function handleSocialFeed(request: Request, env: Env): Promise<Response> {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return json({ error: "Method not allowed." }, 405);
  }
  if (!authorizeInternalRequest(request, env)) {
    return unauthorized();
  }

  const requested = new URL(request.url).searchParams.get("date");
  const date = requested == null ? todayUtcDate() : parseIsoDateParam(requested);
  if (date == null) {
    return json(
      { error: { code: "invalid_date", message: "date must be a real YYYY-MM-DD calendar date" } },
      400,
    );
  }

  try {
    const previous = shiftUtcDate(date, -1);
    const [positions, prior] = await Promise.all([
      positionsFor(env, date),
      positionsFor(env, previous),
    ]);
    const payload = buildSocialFeed(date, positions, prior);
    if (request.method === "HEAD") {
      return new Response(null, { status: 200, headers: JSON_HEADERS });
    }
    return json(payload);
  } catch (error) {
    const message = error instanceof Error ? error.message : "social-feed failed";
    return json({ error: { code: "upstream_error", message } }, 502);
  }
}
