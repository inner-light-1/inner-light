// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Build guard: sky station / moon-phase catalog must cover at least 90 days ahead.
 */
import { assertSkyEventsCoverage } from "@/features/sky/lib/skyStationsCatalog";

try {
  assertSkyEventsCoverage();
  console.log("check-sky-events-coverage: at least 90 days of events remain after today");
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
