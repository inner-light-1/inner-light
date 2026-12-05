import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { CORE_ENRICHMENTS, getCoreEnrichment } from "@/features/content/recoveryEnrichment/registry";
import { isRecoveryCorePath } from "@/lib/seo/recoveryCore";

describe("recovery core enrichment content", () => {
  it("covers the GSC / Bing winners", () => {
    for (const path of [
      "/panchang/choghadiya",
      "/panchang/choghadiya/sharjah",
      "/panchang/choghadiya/hamilton",
      "/panchang/choghadiya/los-angeles",
      "/learn/sidereal-vs-tropical",
      "/astrology/horoscope/virgo/weekly",
      "/tools/degrees-to-nakshatra",
      "/astrology/moon-phase",
      "/astrology/2027-calendar",
      "/panchang",
      "/astrology/birth-chart",
      "/numerology/life-path-calculator",
    ]) {
      assert.ok(getCoreEnrichment(path), `missing enrichment for ${path}`);
    }
  });

  for (const entry of CORE_ENRICHMENTS) {
    it(`${entry.path} meets the enrichment contract`, () => {
      assert.ok(isRecoveryCorePath(entry.path), "page itself must be core");
      assert.ok(entry.examples.length >= 2 && entry.examples.length <= 3, "2–3 worked examples");
      assert.equal(entry.faqs.length, 5, "exactly five FAQs");
      assert.equal(entry.related.length, 3, "exactly three related core pages");
      assert.ok(entry.mistakes.length >= 3, "common mistakes");
      assert.ok(entry.method.sources.length >= 1, "at least one source");

      const hrefs = [...entry.related, entry.hub].map((link) => link.href);
      for (const href of hrefs) {
        assert.ok(isRecoveryCorePath(href), `${href} is outside the recovery core`);
        assert.notEqual(href, entry.path, "related links must not point at the page itself");
      }
      assert.equal(new Set(hrefs).size, 4, "related + hub must be four distinct URLs");

      for (const table of [...entry.examples.map((example) => example.table), entry.results]) {
        assert.ok(table.rows.length > 0, `${table.caption} has rows`);
        for (const row of table.rows) {
          assert.equal(row.length, table.columns.length, `${table.caption}: row width matches columns`);
        }
      }
    });
  }
});
