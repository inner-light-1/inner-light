// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  INDEXNOW_ENDPOINT,
  INDEXNOW_HOST,
  INDEXNOW_MAX_URLS_PER_REQUEST,
  buildIndexNowPayload,
  indexNowKeyLocation,
  reasonForIndexNowStatus,
  submitUrls,
} from "./indexnow";

describe("indexnow", () => {
  it("builds the IndexNow JSON body shape", () => {
    const payload = buildIndexNowPayload(
      ["https://inner-light.live/festivals", "https://inner-light.live/learn"],
      "test-key",
    );
    assert.deepEqual(payload, {
      host: INDEXNOW_HOST,
      key: "test-key",
      keyLocation: indexNowKeyLocation("test-key"),
      urlList: ["https://inner-light.live/festivals", "https://inner-light.live/learn"],
    });
    assert.equal(INDEXNOW_HOST, "inner-light.live");
    assert.equal(indexNowKeyLocation("test-key"), "https://inner-light.live/test-key.txt");
  });

  it("maps known status codes to short reasons", () => {
    assert.match(reasonForIndexNowStatus(200), /OK/i);
    assert.match(reasonForIndexNowStatus(400), /Bad request/i);
    assert.match(reasonForIndexNowStatus(403), /key/i);
    assert.match(reasonForIndexNowStatus(422), /Unprocessable/i);
    assert.match(reasonForIndexNowStatus(429), /Too many requests/i);
    assert.match(reasonForIndexNowStatus(429), /not retrying/i);
  });

  it("POSTs application/json with the expected body and does not hit the network", async () => {
    const calls: { url: string; init: RequestInit }[] = [];
    const fetchImpl: typeof fetch = async (input, init) => {
      calls.push({ url: String(input), init: init ?? {} });
      return new Response(null, { status: 200 });
    };

    const results = await submitUrls(["https://inner-light.live/"], {
      fetchImpl,
      key: "0123456789abcdef0123456789abcdef",
    });

    assert.equal(calls.length, 1);
    assert.equal(calls[0].url, INDEXNOW_ENDPOINT);
    assert.equal(calls[0].init.method, "POST");
    assert.equal(
      (calls[0].init.headers as Record<string, string>)["Content-Type"],
      "application/json; charset=utf-8",
    );
    const body = JSON.parse(String(calls[0].init.body)) as {
      host: string;
      key: string;
      keyLocation: string;
      urlList: string[];
    };
    assert.equal(body.host, "inner-light.live");
    assert.equal(body.key, "0123456789abcdef0123456789abcdef");
    assert.equal(body.keyLocation, indexNowKeyLocation("0123456789abcdef0123456789abcdef"));
    assert.deepEqual(body.urlList, ["https://inner-light.live/"]);
    assert.equal(results[0]?.status, 200);
  });

  it("logs 429 without retrying", async () => {
    let calls = 0;
    const fetchImpl: typeof fetch = async () => {
      calls += 1;
      return new Response(null, { status: 429 });
    };
    const results = await submitUrls(["https://inner-light.live/learn"], {
      fetchImpl,
      key: "k",
    });
    assert.equal(calls, 1);
    assert.equal(results[0]?.status, 429);
    assert.match(results[0]?.reason ?? "", /not retrying/i);
  });

  it("chunks above the IndexNow per-request limit", async () => {
    let calls = 0;
    const fetchImpl: typeof fetch = async () => {
      calls += 1;
      return new Response(null, { status: 200 });
    };
    const urls = Array.from(
      { length: INDEXNOW_MAX_URLS_PER_REQUEST + 3 },
      (_, i) => `https://inner-light.live/p/${i}`,
    );
    const results = await submitUrls(urls, { fetchImpl, key: "k" });
    assert.equal(calls, 2);
    assert.equal(results.length, 2);
    assert.equal(results[0]?.urlCount, INDEXNOW_MAX_URLS_PER_REQUEST);
    assert.equal(results[1]?.urlCount, 3);
  });

  it("returns an empty result list for an empty urlList", async () => {
    let calls = 0;
    const fetchImpl: typeof fetch = async () => {
      calls += 1;
      return new Response(null, { status: 200 });
    };
    const results = await submitUrls([], { fetchImpl, key: "k" });
    assert.equal(calls, 0);
    assert.deepEqual(results, []);
  });
});
