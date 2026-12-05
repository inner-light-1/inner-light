// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Env } from "./env";

/**
 * Shared gate for `/api/internal/*`. Clients send `x-internal-key` matching
 * the Worker secret `INTERNAL_API_KEY`. Fail closed when the secret is unset.
 */
export function authorizeInternalRequest(request: Request, env: Env): boolean {
  const expected = env.INTERNAL_API_KEY?.trim();
  if (!expected) return false;
  const provided = request.headers.get("x-internal-key")?.trim();
  return Boolean(provided) && provided === expected;
}
