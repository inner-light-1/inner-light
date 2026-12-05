// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Build public/data/places.json (+ .gz) from GeoNames.
 * Prefers cities5000 when the gzipped file stays under 1.5 MiB; otherwise
 * falls back to cities15000 and includes admin1 (district) in search text.
 *
 * Usage: node scripts/build-places-index.mjs
 */
import fs from "node:fs";
import https from "node:https";
import path from "node:path";
import zlib from "node:zlib";
import { execFileSync } from "node:child_process";
import { createWriteStream } from "node:fs";
import { pipeline } from "node:stream/promises";

const ROOT = process.cwd();
const TMP = path.join(ROOT, ".tmp-check", "geonames");
const OUT_DIR = path.join(ROOT, "public", "data");
const OUT_JSON = path.join(OUT_DIR, "places.json");
const OUT_GZ = path.join(OUT_DIR, "places.json.gz");
const MAX_GZ_BYTES = 1.5 * 1024 * 1024;

function download(url, dest) {
  return new Promise((resolve, reject) => {
    const file = createWriteStream(dest);
    https
      .get(url, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          file.close();
          fs.unlinkSync(dest);
          download(res.headers.location, dest).then(resolve, reject);
          return;
        }
        if (res.statusCode !== 200) {
          reject(new Error(`HTTP ${res.statusCode} for ${url}`));
          return;
        }
        res.pipe(file);
        file.on("finish", () => file.close(() => resolve()));
      })
      .on("error", reject);
  });
}

function loadCountryNames(filePath) {
  const map = new Map();
  for (const line of fs.readFileSync(filePath, "utf8").split("\n")) {
    if (!line || line.startsWith("#")) continue;
    const cols = line.split("\t");
    if (cols.length < 5) continue;
    map.set(cols[0], cols[4]);
  }
  return map;
}

/** admin1CodesASCII: code\tname\tasciiName\tgeonameid */
function loadAdmin1Names(filePath) {
  const map = new Map();
  if (!fs.existsSync(filePath)) return map;
  for (const line of fs.readFileSync(filePath, "utf8").split("\n")) {
    if (!line || line.startsWith("#")) continue;
    const cols = line.split("\t");
    if (cols.length < 2) continue;
    map.set(cols[0], (cols[1] || cols[2] || "").trim());
  }
  return map;
}

async function ensureFile(url, dest, label) {
  if (fs.existsSync(dest)) return;
  console.log(`Downloading ${label}...`);
  await download(url, dest);
}

function extractZip(zipPath, destDir) {
  execFileSync("powershell", [
    "-NoProfile",
    "-Command",
    `Expand-Archive -Path '${zipPath.replace(/'/g, "''")}' -DestinationPath '${destDir.replace(/'/g, "''")}' -Force`,
  ]);
}

function buildPlaces(citiesTxt, countries, admin1, { includeDistrict }) {
  const places = [];
  const seen = new Set();
  for (const line of fs.readFileSync(citiesTxt, "utf8").split("\n")) {
    if (!line) continue;
    const cols = line.split("\t");
    if (cols.length < 19) continue;
    const name = (cols[2] || cols[1] || "").trim();
    const countryCode = (cols[8] || "").trim();
    const country = countries.get(countryCode) || countryCode;
    const admin1Code = (cols[10] || "").trim();
    const district = admin1.get(`${countryCode}.${admin1Code}`) || "";
    const lat = Number(cols[4]);
    const lon = Number(cols[5]);
    const population = Number(cols[14]) || 0;
    const timezone = (cols[17] || "").trim();
    if (!name || !country || !Number.isFinite(lat) || !Number.isFinite(lon) || !timezone) continue;
    const key = `${name.toLowerCase()}|${country.toLowerCase()}|${district.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    places.push({
      n: name,
      c: country,
      d: includeDistrict ? district : "",
      la: Math.round(lat * 1e5) / 1e5,
      lo: Math.round(lon * 1e5) / 1e5,
      tz: timezone,
      p: population,
    });
  }
  places.sort((a, b) => b.p - a.p);
  return places;
}

function writePayload(places, attribution, includeDistrict) {
  const payload = {
    attribution,
    count: places.length,
    places: places.map(({ n, c, d, la, lo, tz }) =>
      includeDistrict && d ? [n, c, la, lo, tz, d] : [n, c, la, lo, tz],
    ),
  };
  const json = JSON.stringify(payload);
  fs.writeFileSync(OUT_JSON, json);
  return json;
}

async function gzipJson() {
  await pipeline(
    fs.createReadStream(OUT_JSON),
    zlib.createGzip({ level: 9 }),
    fs.createWriteStream(OUT_GZ),
  );
  return fs.statSync(OUT_GZ).size;
}

fs.mkdirSync(TMP, { recursive: true });
fs.mkdirSync(OUT_DIR, { recursive: true });

const countryFile = path.join(TMP, "countryInfo.txt");
const admin1File = path.join(TMP, "admin1CodesASCII.txt");
await ensureFile(
  "https://download.geonames.org/export/dump/countryInfo.txt",
  countryFile,
  "countryInfo.txt",
);
await ensureFile(
  "https://download.geonames.org/export/dump/admin1CodesASCII.txt",
  admin1File,
  "admin1CodesASCII.txt",
);

const countries = loadCountryNames(countryFile);
const admin1 = loadAdmin1Names(admin1File);

// Try cities5000 first.
const cities5000Zip = path.join(TMP, "cities5000.zip");
const cities5000Txt = path.join(TMP, "cities5000.txt");
await ensureFile(
  "https://download.geonames.org/export/dump/cities5000.zip",
  cities5000Zip,
  "cities5000.zip",
);
if (!fs.existsSync(cities5000Txt)) {
  console.log("Extracting cities5000.txt...");
  extractZip(cities5000Zip, TMP);
}

let source = "cities5000";
let includeDistrict = false;
let places = buildPlaces(cities5000Txt, countries, admin1, { includeDistrict: false });
writePayload(
  places,
  "Place index derived from GeoNames cities5000 (CC BY 4.0). https://www.geonames.org/",
  false,
);
let gzSize = await gzipJson();
console.log(`cities5000 trial: ${places.length} places, GZ ${(gzSize / 1024 / 1024).toFixed(2)} MiB`);

if (gzSize > MAX_GZ_BYTES) {
  console.log(`GZ exceeds 1.5 MiB — falling back to cities15000 with district search text`);
  source = "cities15000";
  includeDistrict = true;
  const cities15000Zip = path.join(TMP, "cities15000.zip");
  const cities15000Txt = path.join(TMP, "cities15000.txt");
  await ensureFile(
    "https://download.geonames.org/export/dump/cities15000.zip",
    cities15000Zip,
    "cities15000.zip",
  );
  if (!fs.existsSync(cities15000Txt)) {
    console.log("Extracting cities15000.txt...");
    extractZip(cities15000Zip, TMP);
  }
  places = buildPlaces(cities15000Txt, countries, admin1, { includeDistrict: true });
  writePayload(
    places,
    "Place index derived from GeoNames cities15000 (CC BY 4.0), with admin1 district names for search. https://www.geonames.org/",
    true,
  );
  gzSize = await gzipJson();
}

console.log(`Source: ${source}${includeDistrict ? " + district" : ""}`);
console.log(`Wrote ${places.length} places`);
console.log(`JSON ${(fs.statSync(OUT_JSON).size / 1024 / 1024).toFixed(2)} MiB`);
console.log(`GZ   ${(gzSize / 1024 / 1024).toFixed(2)} MiB`);
