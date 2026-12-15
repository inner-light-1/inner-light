// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import assert from "node:assert/strict";
import { describe, it, beforeEach } from "node:test";

import {
  browserSearchParams,
  dateParamFromSearch,
  softNavigate,
  notifyBrowserSearchChanged,
} from "./useBrowserSearch";
import { parseAlmanacDateParam } from "./cityAlmanacDate";

describe("browserSearchParams / dateParamFromSearch", () => {
  it("reads date from a query string", () => {
    assert.equal(
      dateParamFromSearch("?date=2026-12-03", parseAlmanacDateParam),
      "2026-12-03",
    );
    assert.equal(dateParamFromSearch("", parseAlmanacDateParam), undefined);
    assert.equal(dateParamFromSearch("?date=tomorrow", parseAlmanacDateParam), undefined);
  });

  it("parses bare query without leading ?", () => {
    assert.equal(browserSearchParams("date=2026-12-05").get("date"), "2026-12-05");
  });
});

describe("softNavigate", () => {
  beforeEach(() => {
    // jsdom-less: stub minimal history/location for node:test
    const state: { url: string } = { url: "https://inner-light.live/panchang/choghadiya/kanpur" };
    const loc = new URL(state.url);
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: {
        location: {
          get href() {
            return state.url;
          },
          get pathname() {
            return new URL(state.url).pathname;
          },
          get search() {
            return new URL(state.url).search;
          },
          get hash() {
            return new URL(state.url).hash;
          },
          get origin() {
            return loc.origin;
          },
        },
        history: {
          state: null,
          pushState(_data: unknown, _title: string, url?: string | URL | null) {
            if (url != null) state.url = new URL(String(url), state.url).href;
          },
          replaceState(_data: unknown, _title: string, url?: string | URL | null) {
            if (url != null) state.url = new URL(String(url), state.url).href;
          },
        },
        addEventListener() {},
      },
    });
  });

  it("updates window.location.search to the target date", () => {
    softNavigate("/panchang/choghadiya/kanpur?date=2026-12-03", "push");
    assert.equal(window.location.search, "?date=2026-12-03");
    assert.equal(
      dateParamFromSearch(window.location.search, parseAlmanacDateParam),
      "2026-12-03",
    );
  });

  it("clears the date query when navigating to the today canonical", () => {
    softNavigate("/panchang/choghadiya/kanpur?date=2026-12-03", "push");
    softNavigate("/panchang/choghadiya/kanpur", "replace");
    assert.equal(window.location.search, "");
    notifyBrowserSearchChanged();
    assert.equal(dateParamFromSearch(window.location.search, parseAlmanacDateParam), undefined);
  });

  it("does not steal App Router navigations to another pathname", () => {
    softNavigate("/panchang/choghadiya/kanpur?date=2026-12-03", "push");
    // Simulate header/footer Link already updating the URL (e.g. /about).
    window.history.pushState(null, "", "https://inner-light.live/about");
    softNavigate("/panchang/choghadiya/kanpur?date=2026-12-03", "replace");
    assert.equal(window.location.pathname, "/about");
    assert.equal(window.location.search, "");
  });

  it("ignores softNavigate targets whose pathname differs from the current page", () => {
    softNavigate("/about", "push");
    assert.equal(window.location.pathname, "/panchang/choghadiya/kanpur");
  });
});
