// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Fail the build when a published date or time table disagrees with
 * observeFestivalCivilDate or the Mercury 2027 Swiss Ephemeris snapshot.
 */
import fs from "node:fs";
import path from "node:path";

import mercuryFile from "@/features/blog/data/mercury-retrograde-2027.json";
import {
  PUBLISHED_FESTIVAL_CITIES,
  dhanterasBlogRow,
  diwaliFiveDayBlogRow,
  diwaliPradoshBlogRow,
} from "@/features/guides/lib/observeFestivalCivilDate";
import { getContentRoot } from "../src/shared/lib/contentRoot";

const BLOG = path.join(getContentRoot(), "content", "blog");

type Station = { utc: string; sign: string; glance: string };
type LocalRow = {
  label: string;
  utc: string;
  eastern: string;
  pacific: string;
  london: string;
};
type Period = {
  name: string;
  preShadow: string;
  preShadowLabel: string;
  postShadow: string;
  postShadowLabel: string;
  retrograde: Station;
  direct: Station;
  signBoundary: { utc: string; into: string; sentence: string };
  local: { retrograde: LocalRow; direct: LocalRow };
};

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function readPost(slug: string): string {
  return fs.readFileSync(path.join(BLOG, `${slug}.mdx`), "utf8").replace(/\r\n/g, "\n");
}

function shadowLabel(iso: string): string {
  const [, month, day] = iso.slice(0, 10).split("-");
  return `${Number(day)} ${MONTHS[Number(month) - 1]}`;
}

function minute(iso: string): string {
  return iso.slice(11, 16);
}

function requireLine(file: string, body: string, line: string, failures: string[]): void {
  if (!body.includes(line)) failures.push(`${file} missing engine row: ${line}`);
}

function mercuryRows(periods: Period[]): string[] {
  const rows: string[] = [];
  for (const period of periods) {
    if (period.preShadowLabel !== shadowLabel(period.preShadow)) {
      throw new Error(`pre-shadow label drift ${period.name}`);
    }
    if (period.postShadowLabel !== shadowLabel(period.postShadow)) {
      throw new Error(`post-shadow label drift ${period.name}`);
    }
    for (const end of ["retrograde", "direct"] as const) {
      const station = period[end];
      if (!station.glance.includes(`${minute(station.utc)} UTC`)) {
        throw new Error(`${period.name} ${end} glance is not the engine minute`);
      }
      if (!station.glance.includes(station.sign)) {
        throw new Error(`${period.name} ${end} glance dropped the engine sign`);
      }
      const local = period.local[end];
      if (local.utc !== minute(station.utc)) {
        throw new Error(`${period.name} ${end} local UTC is not the engine minute`);
      }
      rows.push(
        `| ${local.label} | ${local.utc} | ${local.eastern} | ${local.pacific} | ${local.london} |`,
      );
    }
    rows.push(
      `| ${period.name} | ${period.preShadowLabel} | ${period.retrograde.glance} | ${period.direct.glance} | ${period.postShadowLabel} |`,
    );
    rows.push(period.signBoundary.sentence);
  }
  return rows;
}

function main(): void {
  const dhanteras = PUBLISHED_FESTIVAL_CITIES.map((city) => dhanterasBlogRow(city));
  const fiveDay = PUBLISHED_FESTIVAL_CITIES.map((city) => diwaliFiveDayBlogRow(city));
  const pradosh = PUBLISHED_FESTIVAL_CITIES.map((city) => diwaliPradoshBlogRow(city));
  const mercury = mercuryRows(mercuryFile.periods as Period[]);

  if (process.argv.includes("--print")) {
    console.log(JSON.stringify({ dhanteras, fiveDay, pradosh, mercury }, null, 2));
    return;
  }

  const failures: string[] = [];
  const dhanterasBody = readPost("dhanteras-2026-puja-time-by-city");
  const diwaliBody = readPost("diwali-2026-lakshmi-puja-time-by-city");
  const mercuryBody = readPost("mercury-retrograde-2027");

  for (const line of dhanteras) requireLine("dhanteras", dhanterasBody, line, failures);
  for (const line of fiveDay) requireLine("diwali five-day", diwaliBody, line, failures);
  for (const line of pradosh) requireLine("diwali pradosh", diwaliBody, line, failures);
  for (const line of mercury) requireLine("mercury", mercuryBody, line, failures);

  const rejected: [string, string, string][] = [
    ["diwali", diwaliBody, "Sat 7 or Sun 8"],
    ["diwali", diwaliBody, "Mon 9 or Tue 10"],
    ["mercury", mercuryBody, "18:16 UTC"],
    ["mercury", mercuryBody, "19:40 UTC"],
    ["mercury", mercuryBody, "20°56"],
    ["mercury", mercuryBody, "2:10 pm BST"],
  ];
  for (const [file, body, phrase] of rejected) {
    if (body.includes(phrase)) failures.push(`${file} still contains superseded text: ${phrase}`);
  }

  if (failures.length) {
    console.error(failures.map((line) => `  - ${line}`).join("\n"));
    process.exit(1);
  }
  console.log(
    `check-blog-engine-tables: ${dhanteras.length} Dhanteras rows, ${fiveDay.length} five-day rows, ${pradosh.length} Pradosh rows, ${mercury.length} Mercury lines`,
  );
}

main();
