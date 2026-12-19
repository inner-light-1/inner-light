// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import robots, { ROBOTS_SITEMAP_URL } from "./robots";
import { CANONICAL_ORIGIN } from "@/lib/seo/pageMetadata";

describe("robots", () => {
  it("points Sitemap at the apex host, never localhost or www", () => {
    assert.equal(ROBOTS_SITEMAP_URL, "https://inner-light.live/sitemap.xml");
    assert.equal(ROBOTS_SITEMAP_URL, `${CANONICAL_ORIGIN}/sitemap.xml`);
    const doc = robots();
    assert.equal(doc.sitemap, ROBOTS_SITEMAP_URL);
    assert.doesNotMatch(String(doc.sitemap), /localhost|www\.inner-light/);
  });

  it("allows crawling and disallows /api/ without throttling * or Bingbot", () => {
    const doc = robots();
    const rules = Array.isArray(doc.rules) ? doc.rules : [doc.rules];
    for (const rule of rules) {
      assert.equal(rule.allow, "/");
      assert.ok(Array.isArray(rule.disallow) && rule.disallow.includes("/api/"));
    }
    const star = rules.find((rule) => rule.userAgent === "*");
    assert.deepEqual(star?.disallow, ["/api/"]);
    assert.equal(star?.crawlDelay, undefined);
    const bing = rules.find((rule) => rule.userAgent === "Bingbot");
    assert.deepEqual(bing?.disallow, ["/api/"]);
    assert.equal(bing?.crawlDelay, undefined);
  });

  it("throttles aggressive SEO scrapers and soft-blocks query variants", () => {
    const rules = robots().rules;
    const list = Array.isArray(rules) ? rules : [rules];
    const ahrefs = list.find((rule) => rule.userAgent === "AhrefsBot");
    assert.equal(ahrefs?.crawlDelay, 30);
    assert.ok(Array.isArray(ahrefs?.disallow) && ahrefs.disallow.includes("/*?*date="));
    const dot = list.find((rule) => rule.userAgent === "DotBot");
    assert.equal(dot?.crawlDelay, 60);
  });
});