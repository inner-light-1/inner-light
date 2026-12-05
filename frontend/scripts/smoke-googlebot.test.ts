// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  GOOGLEBOT_SMARTPHONE_UA,
  SMOKE_PATHS,
  smokeOne,
} from "./smoke-googlebot";

describe("smoke-googlebot", () => {
  it("lists twelve key paths and a Googlebot smartphone UA", () => {
    assert.equal(SMOKE_PATHS.length, 12);
    assert.match(GOOGLEBOT_SMARTPHONE_UA, /Googlebot\/2\.1/);
    assert.match(GOOGLEBOT_SMARTPHONE_UA, /Android/);
  });

  it("passes a minimal healthy HTML response", async () => {
    const html = `<!doctype html><html><head>
      <link rel="canonical" href="https://inner-light.live/learn"/>
      <meta name="robots" content="index, follow"/>
      </head><body><h1>A place to keep reading</h1></body></html>`;
    const fail = await smokeOne("https://inner-light.live", "/learn", async () =>
      new Response(html, { status: 200 }),
    );
    assert.equal(fail, null);
  });

  it("fails on noindex, missing h1, wrong canonical, challenge, and non-200", async () => {
    const cases: { html?: string; status?: number; reason: RegExp }[] = [
      { status: 404, reason: /status 404/ },
      {
        html: `<html><head><link rel="canonical" href="https://inner-light.live/learn"/></head><body></body></html>`,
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
        html: `<html><head><link rel="canonical" href="https://inner-light.live/learn"/><meta name="robots" content="noindex, follow"/></head><body><h1>Learn</h1></body></html>`,
        reason: /noindex/,
      },
      {
        html: `<html><head><title>Just a moment...</title></head><body>Enable JavaScript and cookies to continue</body></html>`,
        reason: /challenge|paused/i,
      },
    ];
    for (const c of cases) {
      const fail = await smokeOne("https://inner-light.live", "/learn", async () =>
        new Response(c.html ?? "", { status: c.status ?? 200 }),
      );
      assert.ok(fail, `expected failure for ${c.reason}`);
      assert.match(fail.reason, c.reason);
    }
  });
});
