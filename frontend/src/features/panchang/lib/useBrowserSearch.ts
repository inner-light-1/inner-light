// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useSyncExternalStore } from "react";

/**
 * Source of truth for almanac ?date= on static export.
 * Next useSearchParams() is unreliable here; we keep an explicit cache and
 * always emit after history updates so React re-renders.
 */
let cachedSearch = "";
let patched = false;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function readWindowSearch(): string {
  return typeof window === "undefined" ? "" : window.location.search;
}

function syncCacheFromWindow() {
  cachedSearch = readWindowSearch();
}

function ensureHistoryPatch() {
  if (patched || typeof window === "undefined") return;
  patched = true;
  syncCacheFromWindow();

  const { pushState, replaceState } = window.history;
  window.history.pushState = function pushStatePatched(...args) {
    const result = pushState.apply(this, args);
    syncCacheFromWindow();
    emit();
    return result;
  };
  window.history.replaceState = function replaceStatePatched(...args) {
    const result = replaceState.apply(this, args);
    syncCacheFromWindow();
    emit();
    return result;
  };
  window.addEventListener("popstate", () => {
    syncCacheFromWindow();
    emit();
  });
}

/** Call after any URL change so subscribers re-read the query string. */
export function notifyBrowserSearchChanged(): void {
  ensureHistoryPatch();
  syncCacheFromWindow();
  emit();
}

/**
 * Update the address bar and notify subscribers.
 * Always emits — do not rely on history monkey-patches alone.
 */
export function softNavigate(href: string, mode: "push" | "replace" = "push"): void {
  if (typeof window === "undefined") return;
  ensureHistoryPatch();
  const url = new URL(href, window.location.origin);
  const next = `${url.pathname}${url.search}${url.hash}`;
  const cur = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (next !== cur) {
    if (mode === "replace") {
      window.history.replaceState(window.history.state, "", next);
    } else {
      window.history.pushState(window.history.state, "", next);
    }
  }
  // History patches may have been overwritten by the framework — force sync.
  syncCacheFromWindow();
  emit();
}

function subscribe(listener: () => void): () => void {
  ensureHistoryPatch();
  syncCacheFromWindow();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSearchSnapshot(): string {
  if (typeof window !== "undefined" && cachedSearch !== window.location.search) {
    cachedSearch = window.location.search;
  }
  return cachedSearch || readWindowSearch();
}

function getServerSearchSnapshot(): string {
  return "";
}

/** Current query string (e.g. `?date=2026-12-05`), reactive to soft nav. */
export function useBrowserSearch(): string {
  return useSyncExternalStore(subscribe, getSearchSnapshot, getServerSearchSnapshot);
}

export function browserSearchParams(search: string): URLSearchParams {
  const q = search.startsWith("?") ? search.slice(1) : search;
  return new URLSearchParams(q);
}

/** Parse a civil YYYY-MM-DD from a query string; undefined if missing/invalid. */
export function dateParamFromSearch(
  search: string,
  parse: (raw: string) => string | undefined,
): string | undefined {
  const raw = browserSearchParams(search).get("date");
  if (raw == null || raw.trim() === "") return undefined;
  return parse(raw.trim());
}
