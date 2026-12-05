// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { ApiError } from "./types";
import {
  ALMANAC_FETCH_TIMEOUT_MS,
  BUILD_API_FETCH_TIMEOUT_MS,
  isAlmanacBackendUrl,
  parseRetryAfterSeconds,
  requestJson,
  waitMsFor429,
} from "./request";

describe("parseRetryAfterSeconds", () => {
  it("parses delay-seconds", () => {
    assert.equal(parseRetryAfterSeconds("12"), 12);
    assert.equal(parseRetryAfterSeconds("0"), 0);
  });

  it("parses HTTP-date relative to now", () => {
    const now = Date.parse("2026-10-04T12:00:00.000Z");
    const header = new Date(now + 5000).toUTCString();
    assert.equal(parseRetryAfterSeconds(header, now), 5);
  });

  it("returns null for missing or invalid values", () => {
    assert.equal(parseRetryAfterSeconds(null), null);
    assert.equal(parseRetryAfterSeconds(""), null);
    assert.equal(parseRetryAfterSeconds("nope"), null);
  });
});

describe("waitMsFor429", () => {
  it("prefers Retry-After, capped for build backoff", () => {
    assert.equal(waitMsFor429(0, 3), 3000);
    assert.equal(waitMsFor429(0, 120), 15_000);
  });

  it("uses exponential backoff when Retry-After is absent", () => {
    assert.equal(waitMsFor429(0, null), 2000);
    assert.equal(waitMsFor429(1, null), 4000);
    assert.equal(waitMsFor429(2, null), 8000);
    assert.equal(waitMsFor429(4, null), 15_000);
  });
});

describe("almanac fetch policy", () => {
  it("recognizes panchang, choghadiya, and moon visibility", () => {
    assert.equal(ALMANAC_FETCH_TIMEOUT_MS, 5_000);
    assert.equal(isAlmanacBackendUrl("https://api.example/api/v1/panchang?date=2026-10-24"), true);
    assert.equal(isAlmanacBackendUrl("https://api.example/api/v1/panchang/choghadiya"), true);
    assert.equal(isAlmanacBackendUrl("https://api.example/api/v1/panchang/moon-visibility"), true);
    assert.equal(isAlmanacBackendUrl("https://api.example/api/v1/astrology/western/positions"), false);
  });

  it("does not call the almanac API during the production build", async () => {
    const previous = process.env.NEXT_PHASE;
    process.env.NEXT_PHASE = "phase-production-build";
    const original = globalThis.fetch;
    let called = false;
    globalThis.fetch = (async () => {
      called = true;
      return new Response("{}", { status: 200 });
    }) as typeof fetch;
    try {
      await assert.rejects(
        () => requestJson("https://api.example/api/v1/panchang?latitude=1&longitude=2"),
        (error: unknown) => error instanceof ApiError && error.code === "almanac_skipped_during_build",
      );
      assert.equal(called, false);
    } finally {
      globalThis.fetch = original;
      if (previous === undefined) delete process.env.NEXT_PHASE;
      else process.env.NEXT_PHASE = previous;
    }
  });

  it("stops an almanac fetch at 5 seconds", async () => {
    const previous = process.env.NEXT_PHASE;
    delete process.env.NEXT_PHASE;
    const original = globalThis.fetch;
    globalThis.fetch = ((_url: unknown, init?: RequestInit) =>
      new Promise((_resolve, reject) => {
        const signal = init?.signal;
        if (!signal) {
          reject(new Error("missing timeout signal"));
          return;
        }
        if (signal.aborted) {
          const error = new Error("timed out");
          error.name = "TimeoutError";
          reject(error);
          return;
        }
        signal.addEventListener("abort", () => {
          const error = new Error("timed out");
          error.name = "TimeoutError";
          reject(error);
        });
      })) as typeof fetch;
    try {
      const started = Date.now();
      await assert.rejects(
        () => requestJson("https://api.example/api/v1/panchang/choghadiya?latitude=1&longitude=2"),
        (error: unknown) => error instanceof ApiError && error.code === "almanac_timeout",
      );
      const elapsed = Date.now() - started;
      assert.ok(elapsed >= 4_500 && elapsed < 8_000, `elapsed ${elapsed}`);
    } finally {
      globalThis.fetch = original;
      if (previous === undefined) delete process.env.NEXT_PHASE;
      else process.env.NEXT_PHASE = previous;
    }
  });

  it("stops non-almanac API fetches during the production build", async () => {
    assert.equal(BUILD_API_FETCH_TIMEOUT_MS, 5_000);
    const previous = process.env.NEXT_PHASE;
    process.env.NEXT_PHASE = "phase-production-build";
    const original = globalThis.fetch;
    globalThis.fetch = ((_url: unknown, init?: RequestInit) =>
      new Promise((_resolve, reject) => {
        const signal = init?.signal;
        if (!signal) {
          reject(new Error("missing timeout signal"));
          return;
        }
        signal.addEventListener("abort", () => {
          const error = new Error("timed out");
          error.name = "TimeoutError";
          reject(error);
        });
      })) as typeof fetch;
    try {
      const started = Date.now();
      await assert.rejects(
        () => requestJson("https://api.example/api/v1/astrology/western/positions"),
        (error: unknown) => error instanceof ApiError && error.code === "build_api_timeout",
      );
      const elapsed = Date.now() - started;
      assert.ok(elapsed >= 4_500 && elapsed < 8_000, `elapsed ${elapsed}`);
    } finally {
      globalThis.fetch = original;
      if (previous === undefined) delete process.env.NEXT_PHASE;
      else process.env.NEXT_PHASE = previous;
    }
  });
});
