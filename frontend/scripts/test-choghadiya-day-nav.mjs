// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Playwright smoke: Yesterday/Today/Tomorrow must keep URL date and UI civil date in sync.
 * Usage: node scripts/test-choghadiya-day-nav.mjs [baseUrl]
 */
import { chromium } from "playwright";

const base = (process.argv[2] || "http://127.0.0.1:3000").replace(/\/$/, "");
const path = "/panchang/choghadiya/kanpur";

function fail(msg) {
  console.error("FAIL:", msg);
  process.exitCode = 1;
}

async function civilDate(page) {
  return page.locator("#choghadiya-date").inputValue();
}

async function activeDayLabel(page) {
  const current = page.locator('nav[aria-label="Choghadiya day"] a[aria-current="page"]');
  if ((await current.count()) === 0) return null;
  return (await current.first().innerText()).trim().toLowerCase();
}

async function headingText(page) {
  return (await page.locator("h1").first().innerText()).trim();
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  page.setDefaultTimeout(20000);

  console.log(`Open ${base}${path}`);
  await page.goto(`${base}${path}`, { waitUntil: "networkidle" });
  await page.waitForSelector("#choghadiya-date");

  const todayCivil = await civilDate(page);
  console.log("today civil date:", todayCivil);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(todayCivil)) {
    fail(`unexpected civil date format: ${todayCivil}`);
  }

  // Tomorrow
  await page.locator('nav[aria-label="Choghadiya day"] a', { hasText: /^Tomorrow$/i }).click();
  await page.waitForTimeout(800);
  const tomorrowUrl = new URL(page.url());
  const tomorrowCivil = await civilDate(page);
  const tomorrowActive = await activeDayLabel(page);
  const tomorrowH1 = await headingText(page);
  console.log("after Tomorrow:", {
    url: tomorrowUrl.search,
    civil: tomorrowCivil,
    active: tomorrowActive,
    h1: tomorrowH1,
  });
  if (tomorrowUrl.searchParams.get("date") !== tomorrowCivil) {
    fail(
      `Tomorrow URL date ${tomorrowUrl.searchParams.get("date")} != civil ${tomorrowCivil}`,
    );
  }
  if (tomorrowCivil === todayCivil) fail("Tomorrow did not change civil date");
  if (tomorrowActive !== "tomorrow") fail(`expected active Tomorrow, got ${tomorrowActive}`);
  if (!/tomorrow/i.test(tomorrowH1)) fail(`H1 should mention tomorrow: ${tomorrowH1}`);

  // Yesterday from today canonical
  await page.locator('nav[aria-label="Choghadiya day"] a', { hasText: /^Today$/i }).click();
  await page.waitForTimeout(500);
  await page.locator('nav[aria-label="Choghadiya day"] a', { hasText: /^Yesterday$/i }).click();
  await page.waitForTimeout(800);
  const yUrl = new URL(page.url());
  const yCivil = await civilDate(page);
  const yActive = await activeDayLabel(page);
  const yH1 = await headingText(page);
  console.log("after Yesterday:", {
    url: yUrl.search,
    civil: yCivil,
    active: yActive,
    h1: yH1,
  });
  if (yUrl.searchParams.get("date") !== yCivil) {
    fail(`Yesterday URL date ${yUrl.searchParams.get("date")} != civil ${yCivil}`);
  }
  if (yCivil === todayCivil) fail("Yesterday did not change civil date");
  if (yActive !== "yesterday") fail(`expected active Yesterday, got ${yActive}`);
  if (!/yesterday/i.test(yH1)) fail(`H1 should mention yesterday: ${yH1}`);

  // Today clears ?date=
  await page.locator('nav[aria-label="Choghadiya day"] a', { hasText: /^Today$/i }).click();
  await page.waitForTimeout(800);
  const tUrl = new URL(page.url());
  const tCivil = await civilDate(page);
  const tActive = await activeDayLabel(page);
  console.log("after Today:", { url: tUrl.search, civil: tCivil, active: tActive });
  if (tUrl.searchParams.get("date")) fail(`Today should clear ?date=, got ${tUrl.search}`);
  if (tCivil !== todayCivil) fail(`Today civil ${tCivil} != original ${todayCivil}`);
  if (tActive !== "today") fail(`expected active Today, got ${tActive}`);

  // Deep link: load with ?date= already set
  const deep = `${base}${path}?date=${tomorrowCivil}`;
  console.log("Deep link", deep);
  await page.goto(deep, { waitUntil: "networkidle" });
  await page.waitForSelector("#choghadiya-date");
  await page.waitForTimeout(800);
  const deepCivil = await civilDate(page);
  const deepActive = await activeDayLabel(page);
  console.log("deep link result:", { civil: deepCivil, active: deepActive, url: page.url() });
  if (deepCivil !== tomorrowCivil) {
    fail(`deep link civil ${deepCivil} != ${tomorrowCivil}`);
  }
  if (deepActive !== "tomorrow") fail(`deep link active ${deepActive}`);

  await browser.close();
  if (process.exitCode) {
    console.error("Day-nav smoke FAILED");
    process.exit(process.exitCode);
  }
  console.log("Day-nav smoke PASSED");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
