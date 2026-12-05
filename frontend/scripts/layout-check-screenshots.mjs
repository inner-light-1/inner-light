// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Capture horoscope layout screenshots at 1440 and 390 widths.
 * Usage: node scripts/layout-check-screenshots.mjs [baseUrl]
 */
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const base = (process.argv[2] || "http://127.0.0.1:3000").replace(/\/$/, "");
const outDir = path.join(process.cwd(), "reports", "layout-check");
fs.mkdirSync(outDir, { recursive: true });

const pages = [
  { id: "daily", path: "/astrology/horoscope/scorpio" },
  { id: "yesterday", path: "/astrology/horoscope/scorpio/yesterday" },
  { id: "tomorrow", path: "/astrology/horoscope/scorpio/tomorrow" },
  { id: "weekly", path: "/astrology/horoscope/scorpio/weekly" },
  { id: "monthly", path: "/astrology/horoscope/scorpio/monthly" },
  { id: "profile", path: "/astrology/signs/scorpio" },
];

const widths = [1440, 390];

const browser = await chromium.launch({ headless: true });
const notes = [];

for (const width of widths) {
  const context = await browser.newContext({
    viewport: { width, height: width === 390 ? 844 : 900 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  for (const entry of pages) {
    const url = `${base}${entry.path}`;
    const file = path.join(outDir, `scorpio-${entry.id}-${width}.png`);
    try {
      const response = await page.goto(url, { waitUntil: "networkidle", timeout: 120_000 });
      await page.waitForTimeout(800);
      await page.screenshot({ path: file, fullPage: false });
      const mainClass = await page.locator("main").first().getAttribute("class");
      notes.push({
        id: entry.id,
        width,
        status: response?.status() ?? 0,
        mainClass,
        file: path.relative(process.cwd(), file),
      });
      console.log(`ok ${entry.id}@${width} -> ${file}`);
    } catch (error) {
      notes.push({
        id: entry.id,
        width,
        error: String(error),
        file: path.relative(process.cwd(), file),
      });
      console.error(`fail ${entry.id}@${width}`, error);
    }
  }
  await context.close();
}

await browser.close();
fs.writeFileSync(path.join(outDir, "capture-notes.json"), JSON.stringify(notes, null, 2));
console.log("Wrote capture-notes.json");
