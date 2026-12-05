import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  OG_LOCALE,
  OG_LOCALE_ALTERNATE,
  absoluteCanonicalUrl,
  normalizeCanonicalPath,
  pageMetadata,
  resolveCanonicalPath,
} from "@/lib/seo/pageMetadata";

describe("open graph locale", () => {
  it("sets en_US as primary and en_IN as alternate, including the horoscope hub", () => {
    assert.equal(OG_LOCALE, "en_US");
    assert.deepEqual([...OG_LOCALE_ALTERNATE], ["en_IN"]);
    const hub = pageMetadata({
      title: "Today's Daily Horoscope for All 12 Signs",
      description: "Read today’s daily horoscope for every tropical sign.",
      canonical: "/astrology/horoscope",
    });
    assert.equal(hub.openGraph?.locale, "en_US");
    assert.deepEqual(hub.openGraph?.alternateLocale, ["en_IN"]);
    const article = pageMetadata({
      title: "Aries Horoscope",
      description: "A daily reading.",
      canonical: "/astrology/horoscope/aries",
      ogType: "article",
    });
    assert.equal(article.openGraph?.locale, "en_US");
    assert.deepEqual(article.openGraph?.alternateLocale, ["en_IN"]);
  });
});

describe("canonical query stripping", () => {
  it("drops ?date= and utm_ from the public canonical", () => {
    assert.equal(
      normalizeCanonicalPath("/panchang/delhi?date=2026-11-01&utm_source=widget"),
      "/panchang/delhi",
    );
    assert.equal(
      absoluteCanonicalUrl("https://inner-light.live/astrology/moon-phase?utm_campaign=embed"),
      "https://inner-light.live/astrology/moon-phase",
    );
    const meta = pageMetadata({
      title: "Panchang",
      description: "Daily panchang.",
      canonical: "/panchang/delhi?date=2026-11-01",
    });
    assert.equal(meta.alternates?.canonical, "https://inner-light.live/panchang/delhi");
  });
});

describe("recovery core canonical parent", () => {
  it("points noindexed non-core pages at their core parent hub", () => {
    const city = pageMetadata({
      title: "Agra Panchang",
      description: "Daily panchang.",
      canonical: "/panchang/agra",
    });
    assert.equal(city.alternates?.canonical, "https://inner-light.live/panchang");
    assert.deepEqual(city.robots, { index: false, follow: true });

    const legacyCalendar = pageMetadata({
      title: "Calendar 2027",
      description: "Sky calendar.",
      canonical: "/astrology/calendar-2027",
    });
    assert.equal(
      legacyCalendar.alternates?.canonical,
      "https://inner-light.live/astrology/2027-calendar",
    );
  });

  it("keeps a self canonical on core pages and on explicit noindex:false", () => {
    const core = pageMetadata({
      title: "Sharjah Choghadiya",
      description: "Choghadiya windows.",
      canonical: "/panchang/choghadiya/sharjah",
    });
    assert.equal(core.alternates?.canonical, "https://inner-light.live/panchang/choghadiya/sharjah");
    assert.equal(core.robots, undefined);

    const forced = pageMetadata({
      title: "Synastry",
      description: "Two charts.",
      canonical: "/astrology/synastry",
      noindex: false,
    });
    assert.equal(forced.alternates?.canonical, "https://inner-light.live/astrology/synastry");
  });
});

describe("almanac day variant canonicals", () => {
  it("maps yesterday tomorrow and today to the undated city URL with forceNoindex", () => {
    assert.deepEqual(resolveCanonicalPath("/panchang/choghadiya/sharjah/today"), {
      path: "/panchang/choghadiya/sharjah",
      forceNoindex: true,
    });
    assert.deepEqual(resolveCanonicalPath("/panchang/delhi/yesterday"), {
      path: "/panchang/delhi",
      forceNoindex: true,
    });
    assert.deepEqual(resolveCanonicalPath("/panchang/choghadiya/irving/tomorrow"), {
      path: "/panchang/choghadiya/irving",
      forceNoindex: true,
    });
  });
});
