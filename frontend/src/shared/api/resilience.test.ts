// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  FORBIDDEN_FALLBACK_PHRASES,
  htmlContainsForbiddenFallback,
  serviceUnavailableResponse,
  throwGenerationFailure,
} from "@/shared/api/generationFailure";
import { ApiError } from "@/shared/api/types";
import {
  clearApiRequestMemoryStateForTests,
  isMemoryCachedBackendUrl,
  requestJson,
  waitMsFor429Once,
  SERVER_API_KEY_HEADER,
} from "@/shared/api/request";

describe("generation failure contract", () => {
  it("never treats forbidden fallback phrases as acceptable HTML", () => {
    for (const phrase of FORBIDDEN_FALLBACK_PHRASES) {
      assert.equal(htmlContainsForbiddenFallback(`prefix ${phrase} suffix`), true);
    }
    assert.equal(htmlContainsForbiddenFallback("<p>Mars at 12.0° Taurus (direct).</p>"), false);
  });

  it("throws instead of returning fallback copy", () => {
    assert.throws(
      () => throwGenerationFailure("This day sky could not be loaded."),
      (error: unknown) =>
        error instanceof Error && error.message.includes("could not be loaded"),
    );
  });

  it("builds a 503 no-store Retry-After 120 response for cold misses", () => {
    const response = serviceUnavailableResponse("upstream down");
    assert.equal(response.status, 503);
    assert.equal(response.headers.get("Retry-After"), "120");
    assert.equal(response.headers.get("Cache-Control"), "no-store");
  });
});

describe("requestJson resilience", () => {
  it("retries 429 once after min(retryAfter, 2s) outside production build", async () => {
    clearApiRequestMemoryStateForTests();
    const previousPhase = process.env.NEXT_PHASE;
    delete process.env.NEXT_PHASE;
    const original = globalThis.fetch;
    let calls = 0;
    const waits: number[] = [];
    const realSetTimeout = globalThis.setTimeout;
    globalThis.setTimeout = ((fn: () => void, ms?: number) => {
      waits.push(ms ?? 0);
      return realSetTimeout(fn, 0);
    }) as typeof setTimeout;

    globalThis.fetch = (async () => {
      calls += 1;
      if (calls === 1) {
        return new Response(JSON.stringify({ error: { code: "rate_limited", message: "slow" } }), {
          status: 429,
          headers: { "Retry-After": "60" },
        });
      }
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    }) as typeof fetch;

    try {
      const body = await requestJson<{ ok: boolean }>(
        "https://api.example/api/v1/astrology/western/positions",
        { method: "POST", body: "{}" },
      );
      assert.equal(body.ok, true);
      assert.equal(calls, 2);
      assert.equal(waits[0], 2000);
    } finally {
      globalThis.fetch = original;
      globalThis.setTimeout = realSetTimeout;
      if (previousPhase === undefined) delete process.env.NEXT_PHASE;
      else process.env.NEXT_PHASE = previousPhase;
      clearApiRequestMemoryStateForTests();
    }
  });

  it("coalesces identical in-flight sky requests and serves from memory TTL", async () => {
    clearApiRequestMemoryStateForTests();
    const previousPhase = process.env.NEXT_PHASE;
    delete process.env.NEXT_PHASE;
    const original = globalThis.fetch;
    let calls = 0;
    globalThis.fetch = (async () => {
      calls += 1;
      await new Promise((r) => setTimeout(r, 20));
      return new Response(JSON.stringify({ n: calls }), { status: 200 });
    }) as typeof fetch;

    try {
      const url = "https://api.example/api/v1/astrology/western/positions";
      const init = { method: "POST" as const, body: '{"d":1}', next: { revalidate: 3600 } };
      const [a, b] = await Promise.all([requestJson<{ n: number }>(url, init), requestJson<{ n: number }>(url, init)]);
      assert.equal(a.n, 1);
      assert.equal(b.n, 1);
      assert.equal(calls, 1);
      const c = await requestJson<{ n: number }>(url, init);
      assert.equal(c.n, 1);
      assert.equal(calls, 1);
      assert.equal(isMemoryCachedBackendUrl(url), true);
    } finally {
      globalThis.fetch = original;
      if (previousPhase === undefined) delete process.env.NEXT_PHASE;
      else process.env.NEXT_PHASE = previousPhase;
      clearApiRequestMemoryStateForTests();
    }
  });

  it("attaches the server API key header when configured", async () => {
    clearApiRequestMemoryStateForTests();
    const previousPhase = process.env.NEXT_PHASE;
    const previousKey = process.env.INNER_LIGHT_SERVER_API_KEY;
    delete process.env.NEXT_PHASE;
    process.env.INNER_LIGHT_SERVER_API_KEY = "test-server-secret";
    const original = globalThis.fetch;
    let seenKey: string | null = null;
    globalThis.fetch = (async (_url: unknown, init?: RequestInit) => {
      seenKey = new Headers(init?.headers).get(SERVER_API_KEY_HEADER);
      return new Response("{}", { status: 200 });
    }) as typeof fetch;

    try {
      await requestJson("https://api.example/api/v1/panchang?latitude=1&longitude=2", {
        next: { revalidate: 60 },
      });
      assert.equal(seenKey, "test-server-secret");
    } finally {
      globalThis.fetch = original;
      if (previousPhase === undefined) delete process.env.NEXT_PHASE;
      else process.env.NEXT_PHASE = previousPhase;
      if (previousKey === undefined) delete process.env.INNER_LIGHT_SERVER_API_KEY;
      else process.env.INNER_LIGHT_SERVER_API_KEY = previousKey;
      clearApiRequestMemoryStateForTests();
    }
  });

  it("propagates 5xx so callers cannot render a 200 fallback page", async () => {
    clearApiRequestMemoryStateForTests();
    const previousPhase = process.env.NEXT_PHASE;
    delete process.env.NEXT_PHASE;
    const original = globalThis.fetch;
    globalThis.fetch = (async () =>
      new Response(JSON.stringify({ error: { code: "upstream", message: "boom" } }), {
        status: 503,
      })) as typeof fetch;

    try {
      await assert.rejects(
        () =>
          requestJson("https://api.example/api/v1/astrology/western/positions", {
            method: "POST",
            body: "{}",
          }),
        (error: unknown) => error instanceof ApiError && error.status === 503,
      );
    } finally {
      globalThis.fetch = original;
      if (previousPhase === undefined) delete process.env.NEXT_PHASE;
      else process.env.NEXT_PHASE = previousPhase;
      clearApiRequestMemoryStateForTests();
    }
  });
});

describe("waitMsFor429Once", () => {
  it("caps wait at 2 seconds", () => {
    assert.equal(waitMsFor429Once(60), 2000);
    assert.equal(waitMsFor429Once(1), 1000);
    assert.equal(waitMsFor429Once(null), 2000);
  });
});
