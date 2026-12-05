// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import fs from "node:fs";
import path from "node:path";

import { COMPATIBILITY_COPY } from "../src/features/daily/copy";
import { compatibilityPairs } from "../src/features/daily/pairs";
import { tropicalSignIndex, type TropicalSignSlug } from "../src/features/daily/signSlugs";
import { GSC_IMPRESSION_PATHS } from "../src/lib/seo/gscImpressionAllowlist";
import { COMPATIBILITY_INDEX_PAIRS, shouldIndex } from "../src/lib/seo/indexPolicy";
import { WORD_COUNT_FLOORS } from "../src/lib/seo/wordCountFloors";

function wordCount(text: string): number {
  return text
    .split(/\s+/)
    .map((w) => w.trim())
    .filter(Boolean).length;
}

const gsc = new Set<string>(GSC_IMPRESSION_PATHS);
const orderedParams = new Set(compatibilityPairs().map((p) => p.param));

const lines: string[] = [];
lines.push("# Compatibility sitemap index report");
lines.push("");
lines.push("Generated without changing index rules or the allowlist.");
lines.push("");
lines.push("## Allowlist (COMPATIBILITY_INDEX_PAIRS)");
lines.push("");
for (const pair of COMPATIBILITY_INDEX_PAIRS) {
  lines.push(`- ${pair}`);
}
lines.push("");
lines.push("## Per-pair outcome");
lines.push("");
lines.push("| Pair | In sitemap candidates (a≤b) | shouldIndex | Exact reason if not indexable |");
lines.push("| --- | --- | --- | --- |");

let indexable = 0;
for (const pair of COMPATIBILITY_INDEX_PAIRS) {
  const pathName = `/astrology/compatibility/${pair}`;
  const indexed = shouldIndex(pathName);
  if (indexed) indexable += 1;
  const [a, b] = pair.split("-") as [TropicalSignSlug, TropicalSignSlug];
  const aIdx = tropicalSignIndex(a);
  const bIdx = tropicalSignIndex(b);
  const reasons: string[] = [];
  if (aIdx > bIdx) {
    reasons.push(
      "slug order mismatch (allowlist uses reverse zodiac order; sitemap emits a≤b only)",
    );
  }
  if (!orderedParams.has(pair) && !reasons.some((r) => r.includes("slug order"))) {
    reasons.push("slug order mismatch (not in compatibilityPairs() ordered set)");
  }
  const copy = COMPATIBILITY_COPY[pair] ?? "";
  const words = wordCount(copy);
  if (!copy.trim()) {
    reasons.push("missing COMPATIBILITY_COPY entry for this slug (word floor sees 0 words)");
  } else if (words < WORD_COUNT_FLOORS.compatibility) {
    reasons.push(`word floor (${words} < ${WORD_COUNT_FLOORS.compatibility})`);
  }
  if (!gsc.has(pathName) && reasons.length === 0 && !indexed) {
    reasons.push("failed shouldIndex for another rule");
  }
  const inOrdered = orderedParams.has(pair) ? "yes" : "no";
  let reason: string;
  if (indexed) {
    reason = gsc.has(pathName)
      ? "indexable (GSC impressions override thin template)"
      : "indexable";
  } else {
    reason = reasons.join("; ") || "not indexable";
  }
  lines.push(`| ${pair} | ${inOrdered} | ${indexed} | ${reason} |`);
}

lines.push("");
lines.push("## Summary");
lines.push("");
lines.push(`- Indexable pair count: ${COMPATIBILITY_INDEX_PAIRS.length}`);
lines.push(`- Allowlist pairs with shouldIndex true: ${indexable}`);
const sitemapPairs = compatibilityPairs()
  .map((p) => `/astrology/compatibility/${p.param}`)
  .filter((p) => shouldIndex(p));
lines.push(
  `- Ordered pairs that pass shouldIndex (actual compatibility sitemap pair URLs besides the hub): ${sitemapPairs.length}`,
);
for (const p of sitemapPairs) {
  lines.push(`  - ${p}`);
}
lines.push("");
lines.push(
  "The compatibility sitemap therefore lists the hub plus the ordered pair URLs above (2 URLs when only leo-sagittarius clears GSC + allowlist).",
);
lines.push("");

const out = path.join(process.cwd(), "reports", "compat-index-report.md");
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, `${lines.join("\n")}\n`, "utf8");
console.log(out);
console.log(`indexable allowlist pairs: ${indexable}; sitemap ordered pairs: ${sitemapPairs.length}`);
