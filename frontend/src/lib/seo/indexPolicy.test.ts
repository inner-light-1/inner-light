// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  shouldIndex,
  isPanchangIndexCity,
  isCompatibilityIndexPair,
  isChoghadiyaIndexCity,
  INDEXABLE_CITIES,
  cityClearsDepthFloor,
} from "./indexPolicy";

describe("shouldIndex", () => {
  it("indexes horoscope today weekly monthly and hub", () => {
    assert.equal(shouldIndex("/astrology/horoscope"), true);
    assert.equal(shouldIndex("/astrology/horoscope/aries"), true);
    assert.equal(shouldIndex("/astrology/horoscope/aries/weekly"), true);
    assert.equal(shouldIndex("/astrology/horoscope/aries/monthly"), true);
  });

  it("noindexes horoscope yesterday tomorrow and guide subpages without GSC impressions", () => {
    assert.equal(shouldIndex("/astrology/horoscope/aries/yesterday"), false);
    assert.equal(shouldIndex("/astrology/horoscope/aries/tomorrow"), false);
    assert.equal(shouldIndex("/astrology/horoscope/aries/friendship"), false);
    assert.equal(shouldIndex("/astrology/signs/aries"), true);
  });

  it("keeps GSC impression paths indexed including former guide URLs", () => {
    assert.equal(shouldIndex("/astrology/horoscope/sagittarius/personality"), true);
    assert.equal(shouldIndex("/astrology/horoscope/pisces/personality"), true);
  });

  it("indexes every pairs.json compatibility reading that clears the floor", () => {
    assert.equal(isCompatibilityIndexPair("aries-leo"), true);
    assert.equal(shouldIndex("/astrology/compatibility/aries-leo"), true);
    assert.equal(shouldIndex("/astrology/compatibility/leo-sagittarius"), true);
    assert.equal(isCompatibilityIndexPair("aries-taurus"), true);
    assert.equal(shouldIndex("/astrology/compatibility/aries-taurus"), true);
    assert.equal(shouldIndex("/astrology/compatibility/aries-zzzz"), false);
    assert.equal(shouldIndex("/astrology/compatibility/not-a-pair"), false);
  });

  it("indexes cities with depth or GSC demand; rejects unknown slugs", () => {
    assert.equal(INDEXABLE_CITIES.includes("delhi"), true);
    assert.equal(cityClearsDepthFloor("delhi"), true);
    assert.equal(cityClearsDepthFloor("irvine"), true);
    assert.equal(cityClearsDepthFloor("edinburgh"), true);
    assert.equal(isPanchangIndexCity("delhi"), true);
    assert.equal(isChoghadiyaIndexCity("mumbai"), true);
    assert.equal(shouldIndex("/panchang/delhi"), true);
    assert.equal(shouldIndex("/panchang/london"), true);
    assert.equal(shouldIndex("/panchang/choghadiya/toronto"), true);
    assert.equal(shouldIndex("/panchang/varanasi"), true);
    assert.equal(shouldIndex("/panchang/choghadiya/varanasi"), true);
    assert.equal(shouldIndex("/panchang/irving"), true);
    assert.equal(shouldIndex("/panchang/chicago"), true);
    assert.equal(shouldIndex("/panchang/sydney"), true);
    assert.equal(shouldIndex("/panchang/choghadiya/sharjah"), true);
    assert.equal(shouldIndex("/panchang/choghadiya/muscat"), true);
    assert.equal(shouldIndex("/panchang/choghadiya/sunnyvale"), true);
    assert.equal(shouldIndex("/panchang/sunnyvale"), true);
    // Full catalogue cities with depth are now indexable.
    assert.equal(shouldIndex("/panchang/irvine"), true);
    assert.equal(shouldIndex("/panchang/edinburgh"), true);
    assert.equal(shouldIndex("/panchang/not-a-real-city"), false);
  });

  it("noindexes yesterday tomorrow and today city variants", () => {
    assert.equal(shouldIndex("/panchang/delhi/yesterday"), false);
    assert.equal(shouldIndex("/panchang/delhi/tomorrow"), false);
    assert.equal(shouldIndex("/panchang/delhi/today"), false);
    assert.equal(shouldIndex("/panchang/nottingham/yesterday"), false);
    assert.equal(shouldIndex("/panchang/choghadiya/varanasi/yesterday"), false);
    assert.equal(shouldIndex("/panchang/choghadiya/irving/tomorrow"), false);
    assert.equal(shouldIndex("/panchang/choghadiya/muscat/yesterday"), false);
    assert.equal(shouldIndex("/panchang/choghadiya/sharjah/today"), false);
    assert.equal(shouldIndex("/panchang/orlando/tomorrow"), false);
    assert.equal(shouldIndex("/panchang/irvine/yesterday"), false);
  });

  it("keeps panchang hubs indexed", () => {
    assert.equal(shouldIndex("/panchang"), true);
    assert.equal(shouldIndex("/panchang/cities"), true);
    assert.equal(shouldIndex("/panchang/rahu-kaal"), true);
    assert.equal(shouldIndex("/panchang/abhijit-muhurta"), true);
    assert.equal(shouldIndex("/panchang/choghadiya"), true);
    assert.equal(shouldIndex("/panchang/choghadiya/cities"), true);
  });

  it("noindexes blog example and widget embeds", () => {
    assert.equal(shouldIndex("/blog/example"), false);
    assert.equal(shouldIndex("/widgets/horoscope"), false);
    assert.equal(shouldIndex("/widgets"), true);
  });

  it("noindexes thin learn/compat templates unless they have GSC impressions", () => {
    assert.equal(shouldIndex("/learn/yogas"), true);
    assert.equal(shouldIndex("/learn/sidereal-vs-tropical"), true);
    assert.equal(shouldIndex("/astrology/compatibility/leo-sagittarius"), true);
  });

  it("indexes per-nakshatra guides that clear the word floor", () => {
    assert.equal(shouldIndex("/learn/nakshatra"), true);
    assert.equal(shouldIndex("/learn/nakshatra/ashwini"), true);
    assert.equal(shouldIndex("/learn/nakshatra/uttara-ashadha"), true);
    assert.equal(shouldIndex("/learn/nakshatra/revati"), true);
  });

  it("indexes about and author trust pages", () => {
    assert.equal(shouldIndex("/about"), true);
    assert.equal(shouldIndex("/author/aanukul-mishra"), true);
  });

  it("noindexes removed and draft festival guides", () => {
    assert.equal(shouldIndex("/guides/maha-shivaratri"), false);
    assert.equal(shouldIndex("/guides/ganesh-chaturthi"), false);
    assert.equal(shouldIndex("/guides/vaishnava-prabodhini-ekadashi"), false);
    assert.equal(shouldIndex("/guides/eid-al-fitr-2027"), false);
    assert.equal(shouldIndex("/guides/dhanteras"), true);
    assert.equal(shouldIndex("/guides/navratri-start"), false);
    assert.equal(shouldIndex("/guides/diwali-muhurat-2026"), false);
  });
});
