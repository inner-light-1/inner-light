// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

function source(relativePath: string): string {
  return readFileSync(new URL(relativePath, import.meta.url), "utf8");
}

describe("city almanac static export", () => {
  it("prerenders every almanac city", () => {
    const file = source("./fetchCityAlmanac.ts");
    assert.match(
      file,
      /export function almanacGenerateStaticParams\(\): \{ city: string \}\[\] \{\r?\n  return almanacStaticParams\(\);\r?\n\}/,
    );
  });

  it("never hits the live API during production build (prebuilt JSON only)", () => {
    const file = source("./fetchCityAlmanac.ts");
    assert.match(file, /if \(isProductionBuild\(\) && !fresh\) \{\r?\n    return readPrebuiltAlmanac/);
    assert.doesNotMatch(file, /skipDuringBuild/);
    assert.match(file, /export function isAlmanacIndexCity/);
  });

  it("returns null after retry instead of throwing (never 500 the city page)", () => {
    const file = source("./fetchCityAlmanac.ts");
    assert.match(file, /withOneRetry/);
    assert.match(file, /serving page shell without preloaded data/);
    assert.match(file, /logAlmanacFetchFailure\("panchang", city, error\);\r?\n    return null;/);
    assert.match(file, /logAlmanacFetchFailure\("choghadiya", city, error\);\r?\n    return null;/);
  });

  it("city today routes are fully static (no revalidate, dynamicParams=false)", () => {
    const pages = [
      "../../../app/panchang/[city]/page.tsx",
      "../../../app/panchang/choghadiya/[city]/page.tsx",
    ];
    for (const page of pages) {
      const file = source(page);
      assert.doesNotMatch(file, /export const revalidate/);
      assert.match(file, /export const dynamicParams = false/);
      assert.match(file, /return almanacGenerateStaticParams\(\)/);
      assert.doesNotMatch(file, /searchParams:\s*\{/);
      assert.doesNotMatch(file, /unstable_noStore/);
    }
  });

  it("day-segment routes are absent; Cloudflare _redirects owns yesterday/tomorrow/today", () => {
    const pages = [
      "../../../app/panchang/[city]/[day]/page.tsx",
      "../../../app/panchang/choghadiya/[city]/[day]/page.tsx",
    ];
    for (const page of pages) {
      assert.equal(existsSync(fileURLToPath(new URL(page, import.meta.url))), false);
    }
    const redirects = source("../../../public/_redirects");
    assert.match(redirects, /\/panchang\/:city\/yesterday \/panchang\/:city 301/);
    assert.match(redirects, /\/panchang\/:city\/tomorrow \/panchang\/:city 301/);
    assert.match(
      redirects,
      /\/panchang\/choghadiya\/:city\/yesterday \/panchang\/choghadiya\/:city 301/,
    );
  });
});
