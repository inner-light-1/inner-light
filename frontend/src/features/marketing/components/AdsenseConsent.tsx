// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import Script from "next/script";

import { ADSENSE_CONSENT_ID, ADS_ENABLED } from "@/shared/config/ads";

/**
 * Hook point for Google-certified consent messaging (Funding Choices /
 * AdSense Privacy & messaging). Loads only when ads are enabled and
 * NEXT_PUBLIC_ADSENSE_CONSENT_ID is set.
 */
export function AdsenseConsent() {
  if (!ADS_ENABLED || !ADSENSE_CONSENT_ID) return null;

  return (
    <Script
      id="adsense-consent-fc"
      strategy="afterInteractive"
      src={`https://fundingchoicesmessages.google.com/i/${encodeURIComponent(ADSENSE_CONSENT_ID)}?ers=1`}
    />
  );
}
