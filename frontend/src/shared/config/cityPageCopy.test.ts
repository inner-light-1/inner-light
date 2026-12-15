// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { ALMANAC_CITIES, ALMANAC_REVALIDATE_SECONDS, almanacSitemapPaths, getAlmanacCity } from "./cities";
import {
  CITY_BLURB_TEMPLATES,
  blurbTemplateIndex,
  cityBlurbSkeleton,
  cityCopyCombo,
  cityPageCopy,
} from "./cityPageCopy";
import { isPanchangIndexCity } from "@/lib/seo/indexPolicy";

import { nearbyAlmanacCities } from "./nearbyCities";

describe("ALMANAC_CITIES", () => {
  it("has unique slugs and about 100 validated cities", () => {
    const slugs = ALMANAC_CITIES.map((city) => city.slug);
    assert.equal(new Set(slugs).size, slugs.length);
    assert.ok(slugs.length >= 100);
    assert.ok(slugs.length <= 200);
    for (const city of ALMANAC_CITIES) {
      assert.ok(city.timezone.includes("/"), city.slug);
    }
    assert.equal(ALMANAC_REVALIDATE_SECONDS, 86400);
  });

  it("feeds today-only panchang and choghadiya paths into the sitemap pipeline", () => {
    const paths = almanacSitemapPaths();
    assert.equal(paths.length, ALMANAC_CITIES.length * 2);
    assert.ok(paths.includes("/panchang/surat"));
    assert.ok(paths.includes("/panchang/choghadiya/leeds"));
    assert.ok(paths.includes("/panchang/washington-dc"));
    assert.ok(paths.includes("/panchang/choghadiya/guwahati"));
    assert.ok(paths.includes("/panchang/dubai"));
    assert.ok(paths.includes("/panchang/choghadiya/singapore"));
    assert.ok(paths.includes("/panchang/kuala-lumpur"));
    assert.ok(paths.includes("/panchang/choghadiya/reading"));
    assert.ok(paths.includes("/panchang/markham"));
    assert.equal(
      paths.some((path) => path.endsWith("/yesterday") || path.endsWith("/tomorrow")),
      false,
    );
  });

  it("keeps Dubai at the city, not the emirate centroid", () => {
    const city = getAlmanacCity("dubai");
    assert.ok(city);
    assert.ok(Math.abs(city.latitude - 25.26) < 0.08);
    assert.ok(Math.abs(city.longitude - 55.29) < 0.08);
  });

  it("keeps Columbus in Ohio, not the Georgia namesake", () => {
    const city = getAlmanacCity("columbus");
    assert.ok(city);
    assert.ok(Math.abs(city.latitude - 39.96) < 0.08);
    assert.ok(city.longitude < -82);
  });

  it("keeps Portland in Oregon, not the Maine namesake", () => {
    const city = getAlmanacCity("portland");
    assert.ok(city);
    assert.ok(Math.abs(city.latitude - 45.52) < 0.08);
    assert.ok(city.longitude < -120);
  });

  it("keeps Reading in Berkshire, not Pennsylvania", () => {
    const city = getAlmanacCity("reading");
    assert.ok(city);
    assert.ok(Math.abs(city.latitude - 51.46) < 0.08);
    assert.ok(city.longitude < 0);
  });

  it("keeps Hamilton in Ontario, not New Zealand", () => {
    const city = getAlmanacCity("hamilton");
    assert.ok(city);
    assert.ok(Math.abs(city.latitude - 43.26) < 0.08);
    assert.ok(city.longitude < -79);
  });

  it("keeps Newcastle in New South Wales, not Tyne and Wear", () => {
    const city = getAlmanacCity("newcastle");
    assert.ok(city);
    assert.ok(Math.abs(city.latitude + 32.93) < 0.08);
    assert.ok(city.longitude > 150);
  });

  it("keeps Mangalore at the coastal city, not the Bagalkote hamlet", () => {
    const city = getAlmanacCity("mangalore");
    assert.ok(city);
    assert.ok(Math.abs(city.latitude - 12.87) < 0.05);
    assert.ok(Math.abs(city.longitude - 74.84) < 0.05);
  });

  it("keeps Leeds in West Yorkshire, not the Kent namesake", () => {
    const city = getAlmanacCity("leeds");
    assert.ok(city);
    assert.ok(Math.abs(city.latitude - 53.8) < 0.1);
    assert.ok(city.longitude < 0);
  });
});

describe("nearbyAlmanacCities", () => {
  it("returns 3 indexable panchang cities and never includes self", () => {
    for (const city of ALMANAC_CITIES) {
      const nearby = nearbyAlmanacCities(city);
      assert.equal(nearby.length, 3);
      assert.equal(
        nearby.some((item) => item.slug === city.slug),
        false,
      );
      for (const item of nearby) {
        assert.equal(isPanchangIndexCity(item.slug), true, item.slug);
      }
    }
  });

  it("picks indexable neighbours for Mumbai and London", () => {
    const mumbai = getAlmanacCity("mumbai");
    const london = getAlmanacCity("london");
    assert.ok(mumbai && london);
    const mumbaiNear = nearbyAlmanacCities(mumbai, 3, "panchang").map((city) => city.slug);
    const londonNear = nearbyAlmanacCities(london, 3, "panchang").map((city) => city.slug);
    assert.ok(mumbaiNear.includes("delhi") || mumbaiNear.includes("gurugram"));
    assert.ok(londonNear.includes("leeds"));
    const londonChoghadiya = nearbyAlmanacCities(london, 3, "choghadiya").map((city) => city.slug);
    assert.ok(
      londonChoghadiya.includes("milton-keynes") || londonChoghadiya.includes("nottingham"),
    );
  });
});

describe("cityPageCopy", () => {
  const date = "2026-09-14";

  it("uses more than one blurb structure across the catalogue", () => {
    const skeletons = new Set(
      ALMANAC_CITIES.map((city) => cityBlurbSkeleton(cityPageCopy("Panchang", city, date).blurb, city)),
    );
    assert.ok(skeletons.size >= 12);
    assert.ok(skeletons.size <= CITY_BLURB_TEMPLATES.length);
  });

  it("assigns every blurb template at least once", () => {
    const used = new Set(ALMANAC_CITIES.map((city) => blurbTemplateIndex(city.name)));
    assert.equal(used.size, CITY_BLURB_TEMPLATES.length);
  });

  it("gives each city a unique blurb+fact pairing", () => {
    const seen = new Set<string>();
    for (const city of ALMANAC_CITIES) {
      const copy = cityPageCopy("Panchang", city, date);
      const key = `${copy.blurb}\n${copy.fact}`;
      assert.equal(seen.has(key), false, city.slug);
      seen.add(key);
    }
  });

  it("does not collapse to one template+fact-kind combination", () => {
    const combos = new Set(
      ALMANAC_CITIES.map((city) => {
        const combo = cityCopyCombo(city, date);
        return `${combo.templateIndex}:${combo.factKind}:${combo.peerSlug ?? ""}`;
      }),
    );
    assert.ok(combos.size >= CITY_BLURB_TEMPLATES.length);
  });
});
