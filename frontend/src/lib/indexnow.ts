// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * IndexNow — notify Bing and Yandex of new or changed URLs.
 * Google is not part of IndexNow; do not treat this as Google indexing.
 *
 * Callers should pass only new or changed absolute https URLs.
 * Full-site submission is reserved for the one-off scripts/submit-indexnow.ts
 * (fetch live /sitemap.xml index → child urlsets → POST batches).
 *
 * Scheduling (ops, not code):
 * - After deploy / content publish: `npm run submit:indexnow` with INDEXNOW_KEY set.
 * - On path revalidate: POST /api/internal/revalidate already calls submitUrls for
 *   the touched URLs when INDEXNOW_KEY is present.
 * - Optional cron: schedule submit:indexnow daily; do not invent a Google IndexNow.
 *
 * The key file must be served publicly at indexNowKeyLocation(key), i.e.
 * public/<INDEXNOW_KEY>.txt. It ships in the private content package, not here.
 *
 * No scheduled festival-data regen job exists yet. When one is added, call
 * submitUrls with only the festival guide URLs that were created or updated.
 */

export const INDEXNOW_HOST = "inner-light.live";
export const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";
/** Public URL of the key file for a given key (public/<key>.txt). */
export function indexNowKeyLocation(key: string): string {
  return `https://${INDEXNOW_HOST}/${key}.txt`;
}

/** IndexNow allows up to 10_000 URLs per request. */
export const INDEXNOW_MAX_URLS_PER_REQUEST = 10_000;

const RESPONSE_REASON: Record<number, string> = {
  200: "OK — URLs received",
  202: "Accepted — URLs received for processing",
  400: "Bad request — invalid format",
  403: "Forbidden — key invalid or keyLocation mismatch",
  422: "Unprocessable — URLs do not match host or key",
  429: "Too many requests — not retrying",
};

export type IndexNowSubmitResult = {
  status: number;
  reason: string;
  urlCount: number;
};

export type IndexNowPayload = {
  host: string;
  key: string;
  keyLocation: string;
  urlList: string[];
};

export function indexNowKeyFromEnv(
  env: NodeJS.ProcessEnv = process.env,
): string {
  const key = env.INDEXNOW_KEY?.trim();
  if (!key) {
    throw new Error("INDEXNOW_KEY is not set");
  }
  return key;
}

export function buildIndexNowPayload(urls: string[], key: string): IndexNowPayload {
  return {
    host: INDEXNOW_HOST,
    key,
    keyLocation: indexNowKeyLocation(key),
    urlList: urls,
  };
}

export function reasonForIndexNowStatus(status: number): string {
  return RESPONSE_REASON[status] ?? `Unexpected status ${status}`;
}

function chunkUrls(urls: string[], size: number): string[][] {
  if (urls.length === 0) return [];
  const chunks: string[][] = [];
  for (let i = 0; i < urls.length; i += size) {
    chunks.push(urls.slice(i, i + size));
  }
  return chunks;
}

async function postIndexNowBatch(
  urls: string[],
  key: string,
  fetchImpl: typeof fetch,
): Promise<IndexNowSubmitResult> {
  const payload = buildIndexNowPayload(urls, key);
  const response = await fetchImpl(INDEXNOW_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
  });
  const status = response.status;
  const reason = reasonForIndexNowStatus(status);
  // eslint-disable-next-line no-console -- intentional operational log for submit outcomes
  console.info(`[indexnow] ${status} ${reason} (${urls.length} URL${urls.length === 1 ? "" : "s"})`);
  return { status, reason, urlCount: urls.length };
}

/**
 * POST urlList to IndexNow. Does not retry on 429 — logs and returns.
 * Batches above INDEXNOW_MAX_URLS_PER_REQUEST into multiple requests.
 */
export async function submitUrls(
  urls: string[],
  options?: { fetchImpl?: typeof fetch; key?: string },
): Promise<IndexNowSubmitResult[]> {
  if (urls.length === 0) return [];
  const key = options?.key ?? indexNowKeyFromEnv();
  const fetchImpl = options?.fetchImpl ?? fetch;
  const results: IndexNowSubmitResult[] = [];
  for (const batch of chunkUrls(urls, INDEXNOW_MAX_URLS_PER_REQUEST)) {
    results.push(await postIndexNowBatch(batch, key, fetchImpl));
  }
  return results;
}
