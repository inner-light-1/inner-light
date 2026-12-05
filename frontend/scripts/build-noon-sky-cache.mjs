// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Build data/horoscope/noon-sky-cache.json from the calc API.
 * Usage:
 *   node scripts/build-noon-sky-cache.mjs
 *   node scripts/build-noon-sky-cache.mjs https://api.inner-light.live
 *
 * Covers a rolling window so production builds never miss "today".
 */
import fs from "node:fs";
import path from "node:path";

const base = (process.argv[2] || process.env.INNER_LIGHT_API_BASE_URL || "https://api.inner-light.live").replace(
  /\/$/,
  "",
);
const outPath = path.join(process.cwd(), "data", "horoscope", "noon-sky-cache.json");

const PLACE = {
  name: "Reference",
  country: "XX",
  latitude: 0,
  longitude: 0,
  timezone: "UTC",
};

function shift(iso, days) {
  const dt = new Date(`${iso}T00:00:00.000Z`);
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
}

function isoDatesBetween(start, end) {
  const out = [];
  const cursor = new Date(`${start}T00:00:00.000Z`);
  const last = new Date(`${end}T00:00:00.000Z`);
  while (cursor <= last) {
    out.push(cursor.toISOString().slice(0, 10));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return out;
}

async function positionsFor(date) {
  const res = await fetch(`${base}/api/v1/astrology/western/positions`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      birth_date: date,
      birth_time: "12:00:00",
      place: PLACE,
    }),
  });
  if (!res.ok) throw new Error(`${date}: ${res.status} ${await res.text()}`);
  return res.json();
}

const today = new Date().toISOString().slice(0, 10);
const start = "2026-09-30";
const end = shift(today, 21);
const dates = isoDatesBetween(start, end);
const cache = { generated: new Date().toISOString(), source: base, days: {} };

for (const date of dates) {
  const noon = await positionsFor(date);
  const priorDate = shift(date, -1);
  const priorNoon = cache.days[priorDate]
    ? {
        mercury: { tropical: cache.days[priorDate].mercury },
        venus: { tropical: cache.days[priorDate].venus },
      }
    : await positionsFor(priorDate);
  cache.days[date] = {
    sun: noon.sun.tropical,
    moon: noon.moon.tropical,
    mercury: noon.mercury.tropical,
    venus: noon.venus.tropical,
    mars: noon.mars.tropical,
    jupiter: noon.jupiter.tropical,
    saturn: noon.saturn.tropical,
    priorMercury: priorNoon.mercury.tropical,
    priorVenus: priorNoon.venus.tropical,
  };
  process.stdout.write(`ok ${date}\n`);
}

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, `${JSON.stringify(cache, null, 2)}\n`, "utf8");
console.log(`Wrote ${outPath} (${Object.keys(cache.days).length} days, through ${end})`);
