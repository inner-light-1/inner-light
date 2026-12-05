// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

/**
 * Master switch for reserved ad surfaces.
 *
 * NEXT_PUBLIC_ so Server and Client Components share the same inlined value.
 * Unset or any value other than the string "true" leaves ads off.
 */
export const ADS_ENABLED = process.env.NEXT_PUBLIC_ADS_ENABLED === "true";

/**
 * Google AdSense Privacy & messaging (Funding Choices) site ID / script id.
 * Loaded only when ADS_ENABLED is true. Set in the AdSense dashboard.
 */
export const ADSENSE_CONSENT_ID = process.env.NEXT_PUBLIC_ADSENSE_CONSENT_ID?.trim() || "";
