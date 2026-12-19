import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  shouldIndex,
  isPanchangIndexCity,
  isCompatibilityIndexPair,
  INDEXABLE_CITIES,
  cityClearsDepthFloor,
  RECOVERY_CORE_MODE,
} from "./indexPolicy";
import { RECOVERY_CORE_PATHS } from "./recoveryCore";

describe("shouldIndex (recovery core mode)", () => {
  it("enables recovery core mode", () => {
    assert.equal(RECOVERY_CORE_MODE, true);
    assert.ok(RECOVERY_CORE_PATHS.length >= 50 && RECOVERY_CORE_PATHS.length <= 130);
  });

  it("indexes every recovery core path", () => {
    for (const path of RECOVERY_CORE_PATHS) {
      assert.equal(shouldIndex(path), true, path);
    }
  });

  it("indexes GSC choghadiya winners and hubs", () => {
    assert.equal(shouldIndex("/panchang/choghadiya/sharjah"), true);
    assert.equal(shouldIndex("/panchang/choghadiya/hamilton"), true);
    assert.equal(shouldIndex("/panchang/choghadiya/los-angeles"), true);
    assert.equal(shouldIndex("/panchang"), true);
    assert.equal(shouldIndex("/panchang/choghadiya"), true);
    assert.equal(shouldIndex("/astrology/2027-calendar"), true);
    assert.equal(shouldIndex("/embed"), true);
  });

  it("noindexes day variants", () => {
    assert.equal(shouldIndex("/panchang/delhi/yesterday"), false);
    assert.equal(shouldIndex("/panchang/choghadiya/sharjah/today"), false);
    assert.equal(shouldIndex("/astrology/horoscope/aries/yesterday"), false);
  });

  it("noindexes pages outside the core", () => {
    assert.equal(shouldIndex("/panchang/irvine"), false);
    assert.equal(shouldIndex("/panchang/choghadiya/toronto"), false);
    assert.equal(shouldIndex("/astrology/compatibility/aries-taurus"), false);
    assert.equal(shouldIndex("/astrology/horoscope/aries/monthly"), false);
    assert.equal(shouldIndex("/learn/nakshatra/ashwini"), false);
    assert.equal(shouldIndex("/learn/yogas"), false);
    assert.equal(shouldIndex("/astrology/horoscope/sagittarius/personality"), false);
    assert.equal(shouldIndex("/guides/dhanteras"), false);
    assert.equal(shouldIndex("/blog/example"), false);
    assert.equal(shouldIndex("/blog/how-to-read-a-panchang"), true);
    assert.equal(shouldIndex("/blog/mercury-retrograde-2027"), true);
    assert.equal(shouldIndex("/widgets/horoscope"), false);
    assert.equal(shouldIndex("/widgets/sky-status"), false);
  });

  it("keeps depth helpers available for prebuild", () => {
    assert.equal(INDEXABLE_CITIES.includes("delhi"), true);
    assert.equal(cityClearsDepthFloor("delhi"), true);
    assert.equal(isPanchangIndexCity("delhi"), true);
    assert.equal(isCompatibilityIndexPair("aries-leo"), true);
  });
});
