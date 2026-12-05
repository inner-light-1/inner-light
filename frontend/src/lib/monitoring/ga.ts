// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Google Analytics 4 bootstrap: strip the query string from page_location /
 * page_path before any page_view is attributed (share links may carry birth
 * date, time, and place).
 *
 * GA4 has no gtag equivalent of UA's "Exclude URL Query Parameters". We
 * override page_location (and send our own page_views) instead.
 *
 * If Enhanced Measurement "Page changes based on browser history events" is
 * on in the GA4 admin, turn it off so history navigations are not double-
 * counted with an unredacted URL. This script owns those page_views.
 */

export const GA_MEASUREMENT_ID = "G-RT9VTK2443";

/** localStorage key for Accept / Decline analytics cookies. */
export const GA_CONSENT_STORAGE_KEY = "inner-light-analytics-consent";

export type GaConsentChoice = "accepted" | "declined";

export function isGaConsentChoice(value: string | null): value is GaConsentChoice {
  return value === "accepted" || value === "declined";
}

/** @deprecated Kept for tests/compat; analytics now strips the entire query. */
export const GA_REDACTED_QUERY_PARAMS = [
  "date",
  "time",
  "city",
  "country",
  "name",
  "gender",
  "unknown",
  "lat",
  "lon",
  "latitude",
  "longitude",
  "house",
  "ayanamsha",
  "system",
] as const;

/** Strip the query string from a full URL. Safe for absolute hrefs. */
export function redactAnalyticsUrl(href: string): string {
  const url = new URL(href);
  url.search = "";
  return url.toString();
}

/** Inline browser script for next/script. */
export const gaBootstrapScript = `(function () {
  var MEASUREMENT_ID = ${JSON.stringify(GA_MEASUREMENT_ID)};

  function redactedLocation() {
    try {
      return location.origin + location.pathname + location.hash;
    } catch (e) {
      return location.href.split("?")[0];
    }
  }

  function redactedPath() {
    return location.pathname + location.hash;
  }

  window.dataLayer = window.dataLayer || [];
  function gtag() {
    dataLayer.push(arguments);
  }
  window.gtag = gtag;

  gtag("js", new Date());
  gtag("config", MEASUREMENT_ID, {
    send_page_view: false,
    page_location: redactedLocation(),
    page_path: redactedPath(),
  });

  function trackPageView() {
    gtag("event", "page_view", {
      page_location: redactedLocation(),
      page_path: redactedPath(),
      page_title: document.title,
    });
  }

  trackPageView();

  function onHistoryChange() {
    gtag("set", {
      page_location: redactedLocation(),
      page_path: redactedPath(),
    });
    trackPageView();
  }

  var pushState = history.pushState;
  var replaceState = history.replaceState;
  history.pushState = function () {
    var result = pushState.apply(history, arguments);
    onHistoryChange();
    return result;
  };
  history.replaceState = function () {
    var result = replaceState.apply(history, arguments);
    onHistoryChange();
    return result;
  };
  window.addEventListener("popstate", onHistoryChange);
})();`;
