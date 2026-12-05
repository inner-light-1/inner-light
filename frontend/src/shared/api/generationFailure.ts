// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import { NextResponse } from "next/server";

import { ApiError } from "@/shared/api/types";

export const SERVICE_UNAVAILABLE_RETRY_AFTER_SECONDS = 120;

const FALLBACK_MARKERS = [
  "Reading unavailable",
  "could not be loaded",
  "This day sky could not be loaded",
  "This week sky could not be loaded",
  "This month sky could not be loaded",
] as const;

/** Phrases that must never appear in a cached 200 HTML body after an API failure. */
export const FORBIDDEN_FALLBACK_PHRASES: readonly string[] = FALLBACK_MARKERS;

/**
 * 503 for a cold miss when there is no previous ISR HTML to keep serving.
 * Retry-After 120 + no-store so CDNs and browsers do not cache the failure.
 */
export function serviceUnavailableResponse(cause?: unknown): NextResponse {
  const detail =
    cause instanceof Error
      ? cause.message
      : typeof cause === "string"
        ? cause
        : "Upstream sky or almanac temporarily unavailable";
  return new NextResponse(detail, {
    status: 503,
    headers: {
      "Retry-After": String(SERVICE_UNAVAILABLE_RETRY_AFTER_SECONDS),
      "Cache-Control": "no-store",
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}

/**
 * Fail generation so Next.js ISR keeps the last good page.
 * Callers must not catch this into fallback HTML.
 */
export function throwGenerationFailure(cause?: unknown): never {
  if (cause instanceof ApiError) throw cause;
  if (cause instanceof Error) throw cause;
  throw new ApiError(503, {
    code: "service_unavailable",
    message:
      typeof cause === "string" ? cause : "Upstream sky or almanac temporarily unavailable",
    retryable: true,
  }, { retryAfterSeconds: SERVICE_UNAVAILABLE_RETRY_AFTER_SECONDS });
}

export function htmlContainsForbiddenFallback(html: string): boolean {
  return FORBIDDEN_FALLBACK_PHRASES.some((phrase) => html.includes(phrase));
}
