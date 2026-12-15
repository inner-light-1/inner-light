// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  GOOGLEBOT_SMARTPHONE_UA,
  SMOKE_PATHS,
  extractTemporalCoverage,
  isoDateDiffDays,
  parseCityAlmanacSmokePath,
  smokeOne,
} from "./smoke-googlebot";

describe("smoke-googlebot", () => {
  it("lists indexable smoke paths and a Googlebot smartphone UA", () => {
    assert.equal(SMOKE_PATHS.length, 37);
    assert.match(GOOGLEBOT_SMARTPHONE_UA, /Googlebot\/2\.1/);
    assert.match(GOOGLEBOT_SMARTPHONE_UA, /Android/);
  });

  it("parses city almanac paths", () => {
    assert.deepEqual(parseCityAlmanacSmokePath("/panchang/delhi"), {
      kind: "panchang",
      slug: "delhi",
    });
    assert.deepEqual(parseCityAlmanacSmokePath("/panchang/choghadiya/sharjah"), {
      kind: "choghadiya",
      slug: "sharjah",
    });
    assert.equal(parseCityAlmanacSmokePath("/panchang/choghadiya"), null);
    assert.equal(parseCityAlmanacSmokePath("/panchang/choghadiya/cities"), null);
  });

  it("passes a minimal healthy HTML response", async () => {
    const html = `<!doctype html><html><head>
      <link rel="canonical" href="https://inner-light.live/learn/yoga"/>
      <meta name="robots" content="index, follow"/>
      </head><body><h1>Yoga on the mat and in daily life</h1></body></html>`;
    const fail = await smokeOne("https://inner-light.live", "/learn/yoga", async () =>
      new Response(html, { status: 200 }),
    );
    assert.equal(fail, null);
  });

  it("asserts temporalCoverage within ±1 day on city pages", async () => {
    const stale = `"temporalCoverage":"2000-01-01"`;
    const html = (coverage: string) => `<!doctype html><html><head>
      <link rel="canonical" href="https://inner-light.live/panchang/delhi"/>
      <meta name="robots" content="index, follow"/>
      <script type="application/ld+json">{${coverage}}</script>
      </head><body><h1>Panchang for Delhi</h1></body></html>`;

    const failStale = await smokeOne("https://inner-light.live", "/panchang/delhi", async () =>
      new Response(html(stale), { status: 200 }),
    );
    assert.ok(failStale);
    assert.match(failStale.reason, /temporalCoverage/);

    assert.equal(extractTemporalCoverage(html(stale)), "2000-01-01");
    assert.equal(Math.abs(isoDateDiffDays("2026-03-01", "2026-03-02")), 1);
  });

  it("fails on noindex, missing h1, wrong canonical, challenge, and non-200", async () => {
    const cases: { html?: string; status?: number; reason: RegExp }[] = [
      { status: 404, reason: /status 404/ },
      {
        html: `<html><head><link rel="canonical" href="https://inner-light.live/learn/yoga"/></head><body></body></html>`,
        reason: /h1/,
      },
      {
        html: `<html><head></head><body><h1>Learn</h1></body></html>`,
        reason: /canonical/,
      },
      {
        html: `<html><head><link rel="canonical" href="https://inner-light.live/other"/><meta name="robots" content="index"/></head><body><h1>Learn</h1></body></html>`,
        reason: /canonical/,
      },
      {
        html: `<html><head><link rel="canonical" href="https://inner-light.live/learn/yoga"/><meta name="robots" content="noindex, follow"/></head><body><h1>Learn</h1></body></html>`,
        reason: /noindex/,
      },
      {
        html: `<html><head><title>Just a moment...</title></head><body>Enable JavaScript and cookies to continue</body></html>`,
        reason: /challenge|paused/i,
      },
    ];
    for (const c of cases) {
      const fail = await smokeOne("https://inner-light.live", "/learn/yoga", async () =>
        new Response(c.html ?? "", { status: c.status ?? 200 }),
      );
      assert.ok(fail, `expected failure for ${c.reason}`);
      assert.match(fail.reason, c.reason);
    }
  });
});