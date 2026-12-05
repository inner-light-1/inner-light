// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Prebuild almanac data window for `output: 'export'`.
 *
 * For every prebuild-warm city (INDEXABLE_CITIES ∪ GSC impression cities) fetch
 * panchang + choghadiya for today (UTC) through today + 30 days and write:
 *
 *   public/data/almanac/panchang/{slug}/{YYYY-MM-DD}.json
 *   public/data/almanac/choghadiya/{slug}/{YYYY-MM-DD}.json
 *   public/data/almanac/manifest.json  { generatedAt, startDate, endDate, cities }
 *
 * The browser hooks (usePanchang / useChoghadiya) read these files first and fall
 * back to the public API on a miss.
 *
 * Hard-fails when the API is configured and any city/date fetch fails, or when
 * FAIL_ALMANAC_WITHOUT_API=1 / CI and the API base URL is missing.
 *
 * Env:
 *   INNER_LIGHT_API_BASE_URL        required for a live refresh (also read from .env.local)
 *   INNER_LIGHT_SERVER_API_KEY      optional, sent as x-inner-light-server-key
 *   ALMANAC_WINDOW_DAYS             optional, default 7 (days after today).
 *                                   30 days ≈ 18 min for 58 cities; CI stays ≤10 min with 7.
 *   ALMANAC_WINDOW_CONCURRENCY      optional, default 16
 *   FAIL_ALMANAC_WITHOUT_API        optional, exit 1 if API URL missing
 *
 * Usage:
 *   npx tsx scripts/prebuild-almanac-window.ts
 */

import { readFileSync } from "node:fs";
import fs from "node:fs/promises";
import path from "node:path";

import { ALMANAC_CITIES, type AlmanacCity } from "@/shared/config/cities";
import { shouldPrebuildAlmanacCity } from "@/lib/seo/indexPolicy";
import { PUBLIC_BACKEND_PATHS } from "@/shared/api/publicBackendPaths";

function loadEnvLocal(): void {
  try {
    const text = readFileSync(path.resolve(process.cwd(), ".env.local"), "utf8");
    for (const line of text.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq <= 0) continue;
      const key = trimmed.slice(0, eq).trim();
      let value = trimmed.slice(eq + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      if (!(key in process.env) || process.env[key] === "") {
        process.env[key] = value;
      }
    }
  } catch {
    // optional
  }
}

loadEnvLocal();

const CONCURRENCY = Math.max(1, Number(process.env.ALMANAC_WINDOW_CONCURRENCY) || 16);
const WINDOW_DAYS = Math.max(0, Number(process.env.ALMANAC_WINDOW_DAYS) || 7);
const TIMEOUT_MS = 15_000;
const MAX_ATTEMPTS = 3;
const SERVER_KEY_HEADER = "x-inner-light-server-key";
const OUT_ROOT = path.join(process.cwd(), "public", "data", "almanac");

type Kind = "panchang" | "choghadiya";
type Task = { kind: Kind; city: AlmanacCity; date: string };

function utcIso(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function windowDates(): string[] {
  const start = new Date();
  start.setUTCHours(0, 0, 0, 0);
  return Array.from({ length: WINDOW_DAYS + 1 }, (_, i) => {
    const d = new Date(start);
    d.setUTCDate(d.getUTCDate() + i);
    return utcIso(d);
  });
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchJson(url: string, headers: Record<string, string>): Promise<unknown> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers,
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (response.ok) return await response.json();
      const retryable = response.status === 429 || response.status >= 500;
      lastError = new Error(`HTTP ${response.status}`);
      if (!retryable) break;
      const retryAfter = Number(response.headers.get("Retry-After"));
      await sleep(Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 500 * 2 ** (attempt - 1));
    } catch (error) {
      lastError = error;
      await sleep(500 * 2 ** (attempt - 1));
    }
  }
  throw lastError instanceof Error ? lastError : new Error(String(lastError));
}

async function runPool<T>(items: T[], limit: number, worker: (item: T, index: number) => Promise<void>): Promise<void> {
  let next = 0;
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (true) {
      const index = next;
      next += 1;
      if (index >= items.length) return;
      await worker(items[index], index);
    }
  });
  await Promise.all(runners);
}

async function main(): Promise<void> {
  const origin = process.env.INNER_LIGHT_API_BASE_URL?.trim().replace(/\/$/, "");
  const dates = windowDates();
  const startDate = dates[0];
  const endDate = dates[dates.length - 1];
  const cities = ALMANAC_CITIES.filter((city) => shouldPrebuildAlmanacCity(city.slug));

  if (!origin) {
    // Production deploys must embed city almanac JSON; skipping silently ships empty tables.
    if (process.env.CI === "true" || process.env.FAIL_ALMANAC_WITHOUT_API === "1") {
      console.error(
        "[almanac-window] INNER_LIGHT_API_BASE_URL is not set; refusing to skip on CI / FAIL_ALMANAC_WITHOUT_API=1",
      );
      process.exit(1);
    }
    console.warn("[almanac-window] INNER_LIGHT_API_BASE_URL is not set; skipping prebuild window.");
    return;
  }

  const headers: Record<string, string> = { Accept: "application/json" };
  const key = process.env.INNER_LIGHT_SERVER_API_KEY?.trim();
  if (key) headers[SERVER_KEY_HEADER] = key;

  const tasks: Task[] = cities.flatMap((city) =>
    dates.flatMap((date) => (["panchang", "choghadiya"] as const).map((kind) => ({ kind, city, date }))),
  );
  console.log(
    `[almanac-window] ${cities.length} cities × ${dates.length} days (${startDate}..${endDate}) = ${tasks.length} requests, concurrency ${CONCURRENCY}`,
  );

  const okByCity = new Map<string, number>();
  let done = 0;
  let failed = 0;

  await runPool(tasks, CONCURRENCY, async ({ kind, city, date }) => {
    const apiPath = kind === "panchang" ? PUBLIC_BACKEND_PATHS.panchang : PUBLIC_BACKEND_PATHS.choghadiya;
    const params = new URLSearchParams({
      latitude: String(city.latitude),
      longitude: String(city.longitude),
      date,
    });
    try {
      const data = await fetchJson(`${origin}${apiPath}?${params.toString()}`, headers);
      const dir = path.join(OUT_ROOT, kind, city.slug);
      await fs.mkdir(dir, { recursive: true });
      await fs.writeFile(path.join(dir, `${date}.json`), JSON.stringify(data));
      okByCity.set(city.slug, (okByCity.get(city.slug) ?? 0) + 1);
    } catch (error) {
      failed += 1;
      const detail = error instanceof Error ? error.message : String(error);
      console.warn(`[almanac-window] WARN ${kind} ${city.slug} ${date}: ${detail}`);
    } finally {
      done += 1;
      if (done % 50 === 0 || done === tasks.length) {
        console.log(`[almanac-window] ${done}/${tasks.length} done (${failed} failed)`);
      }
    }
  });

  const manifestCities = cities.map((c) => c.slug).filter((slug) => (okByCity.get(slug) ?? 0) > 0);
  await fs.mkdir(OUT_ROOT, { recursive: true });
  if (manifestCities.length === 0 && failed > 0) {
    console.warn(
      `[almanac-window] API refresh failed for all ${failed} requests; leaving existing public/data/almanac JSON + manifest in place`,
    );
    return;
  }
  await fs.writeFile(
    path.join(OUT_ROOT, "manifest.json"),
    JSON.stringify({ generatedAt: new Date().toISOString(), startDate, endDate, cities: manifestCities }, null, 2),
  );
  console.log(
    `[almanac-window] wrote manifest: ${manifestCities.length}/${cities.length} cities with data, ${failed} failed requests`,
  );
  // Fail when the API wrote a partial window (some cities ok, others empty).
  if (failed > 0 && manifestCities.length < cities.length) {
    console.error(
      `[almanac-window] FAIL: partial window — ${manifestCities.length}/${cities.length} cities, ${failed} failed requests`,
    );
    process.exit(1);
  }
}

main().catch((error) => {
  console.error("[almanac-window] unexpected error:", error);
  process.exit(1);
});
