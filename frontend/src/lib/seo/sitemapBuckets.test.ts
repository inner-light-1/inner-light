// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadSkyEvents } from "@/features/sky/lib/skyEvents";

import {
  SITEMAP_BUCKET_IDS,
  bucketForPath,
  isSitemapBucketId,
  lastModifiedForPath,
  renderSitemapIndexXml,
  renderUrlSetXml,
  sitemapEntriesForPaths,
  sitemapIndexLocs,
  uniqueSitemapPaths,
  utcDayLastmod,
} from "./sitemapBuckets";

describe("sitemapBuckets", () => {
  it("recognizes named bucket ids", () => {
    assert.equal(isSitemapBucketId("core"), true);
    assert.equal(isSitemapBucketId("nope"), false);
    assert.equal(SITEMAP_BUCKET_IDS.length, 6);
  });

  it("assigns paths to the expected buckets", () => {
    assert.equal(bucketForPath("/"), "core");
    assert.equal(bucketForPath("/astrology/horoscope/aries"), "horoscope");
    assert.equal(bucketForPath("/astrology/signs/aries"), "horoscope");
    assert.equal(bucketForPath("/astrology/compatibility/aries-leo"), "compatibility");
    assert.equal(bucketForPath("/panchang/delhi"), "panchang");
    assert.equal(bucketForPath("/learn/kundli"), "learn");
    assert.equal(bucketForPath("/blog/hello"), "blog");
  });

  it("renders a sitemap index pointing at named children with lastmod", () => {
    const xml = renderSitemapIndexXml(sitemapIndexLocs(), new Date("2026-12-02T00:00:00.000Z"));
    assert.match(xml, /sitemapindex/);
    assert.match(xml, /<lastmod>2026-12-02T00:00:00\.000Z<\/lastmod>/);
    for (const id of SITEMAP_BUCKET_IDS) {
      assert.match(xml, new RegExp(`/sitemap/${id}\\.xml`));
    }
  });

  it("drops duplicate sitemap paths and locs", () => {
    assert.deepEqual(
      uniqueSitemapPaths([
        "/astrology/horoscope/aries",
        "/astrology/horoscope/aries",
        "/astrology/horoscope/virgo",
      ]),
      ["/astrology/horoscope/aries", "/astrology/horoscope/virgo"],
    );
    const entries = sitemapEntriesForPaths([
      "/astrology/horoscope/aries",
      "/astrology/horoscope/aries",
      "/astrology/horoscope/aries",
    ]);
    assert.equal(entries.length, 1);
    assert.equal(entries[0]?.url, "https://inner-light.live/astrology/horoscope/aries");
  });

  it("renders a urlset without changefreq or priority", () => {
    const xml = renderUrlSetXml([
      {
        url: "https://inner-light.live/astrology/horoscope",
        lastModified: new Date("2026-10-06T00:00:00.000Z"),
      },
    ]);
    assert.match(xml, /urlset/);
    assert.match(xml, /lastmod/);
    assert.doesNotMatch(xml, /changefreq|priority/);
  });

  it("omits lastmod when a urlset entry has no content date", () => {
    const xml = renderUrlSetXml([{ url: "https://inner-light.live/about" }]);
    assert.doesNotMatch(xml, /lastmod/);
  });

  it("stamps daily readings with the civil day and leaves unchanged pages alone", () => {
    const about = sitemapEntriesForPaths(["/about"])[0];
    const learn = sitemapEntriesForPaths(["/learn/kundli"])[0];
    const sign = sitemapEntriesForPaths(["/astrology/signs/aries"])[0];
    assert.equal(about.lastModified, undefined);
    assert.equal(learn.lastModified, undefined);
    assert.equal(sign.lastModified, undefined);

    const daily = lastModifiedForPath("/astrology/horoscope/aries");
    const weekly = lastModifiedForPath("/astrology/horoscope/aries/weekly");
    const monthly = lastModifiedForPath("/astrology/horoscope/aries/monthly");
    const hub = lastModifiedForPath("/astrology/horoscope");
    const day = utcDayLastmod().toISOString();
    assert.equal(daily?.toISOString(), day);
    assert.equal(weekly?.toISOString(), day);
    assert.equal(monthly?.toISOString(), day);
    assert.equal(hub?.toISOString(), day);
    assert.equal(lastModifiedForPath("/astrology/horoscope/aries")?.toISOString(), day);
  });

  it("uses the legal and sky editorial dates, not today", () => {
    assert.equal(lastModifiedForPath("/privacy-policy")?.toISOString(), "2026-09-28T00:00:00.000Z");
    const sky = loadSkyEvents().updated;
    assert.match(sky ?? "", /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(lastModifiedForPath("/astrology/moon-phase")?.toISOString(), `${sky}T00:00:00.000Z`);
    assert.equal(
      lastModifiedForPath("/astrology/retrogrades-today")?.toISOString(),
      `${sky}T00:00:00.000Z`,
    );
  });
});
