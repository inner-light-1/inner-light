// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { locationSearchQueryFn } from "@/features/location/hooks/useLocationSearch";
import type { ApiFetchInit } from "@/shared/api/request";
import type { LocationCandidate, LocationSearchParams } from "@/shared/api/types";

describe("locationSearchQueryFn signal forwarding", () => {
  it("passes the React Query AbortSignal into searchLocation", async () => {
    const controller = new AbortController();
    const calls: Array<{ params: LocationSearchParams; init?: ApiFetchInit }> = [];

    const search = async (params: LocationSearchParams, init?: ApiFetchInit) => {
      calls.push({ params, init });
      return [] as LocationCandidate[];
    };

    await locationSearchQueryFn("Delhi", 8, search)({ signal: controller.signal });

    assert.equal(calls.length, 1);
    assert.deepEqual(calls[0]?.params, { query: "Delhi", limit: 8 });
    assert.ok(calls[0]?.init?.signal instanceof AbortSignal);
  });
});
