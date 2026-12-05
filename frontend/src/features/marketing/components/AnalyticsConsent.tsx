// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import Link from "next/link";

import {
  GA_CONSENT_STORAGE_KEY,
  GA_MEASUREMENT_ID,
  gaBootstrapScript,
  isGaConsentChoice,
  type GaConsentChoice,
} from "@/lib/monitoring/ga";

type ConsentState = GaConsentChoice | null | "unknown";

/**
 * First-visit Accept / Decline for analytics. GA scripts load only after Accept.
 * Decline is stored until localStorage is cleared.
 */
export function AnalyticsConsent() {
  const [consent, setConsent] = useState<ConsentState>("unknown");

  useEffect(() => {
    try {
      const stored = localStorage.getItem(GA_CONSENT_STORAGE_KEY);
      setConsent(isGaConsentChoice(stored) ? stored : null);
    } catch {
      setConsent(null);
    }
  }, []);

  function persist(choice: GaConsentChoice) {
    try {
      localStorage.setItem(GA_CONSENT_STORAGE_KEY, choice);
    } catch {
      // private mode / blocked storage: still honor in-session
    }
    setConsent(choice);
  }

  const loadGa = consent === "accepted";
  const showBanner = consent === null;

  return (
    <>
      {loadGa ? (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
            strategy="afterInteractive"
          />
          <Script id="google-analytics" strategy="afterInteractive">
            {gaBootstrapScript}
          </Script>
        </>
      ) : null}

      {showBanner ? (
        <div
          role="dialog"
          aria-label="Analytics cookies"
          className="fixed inset-x-0 bottom-0 z-50 border-t border-outline-variant bg-surface-container-lowest px-4 py-4"
        >
          <div className="mx-auto flex max-w-6xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
            <p className="max-w-2xl text-body-sm text-on-surface-variant">
              This site uses analytics cookies to understand traffic. See the{" "}
              <Link
                href="/privacy-policy"
                className="text-primary underline-offset-2 hover:text-primary-container hover:underline"
              >
                privacy policy
              </Link>{" "}
              for details.
            </p>
            <div className="flex shrink-0 flex-wrap gap-2">
              <button
                type="button"
                onClick={() => persist("declined")}
                className="inline-flex min-h-11 items-center justify-center rounded-lg border border-outline-variant px-4 py-2.5 text-label-sm text-on-surface hover:bg-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                Decline
              </button>
              <button
                type="button"
                onClick={() => persist("accepted")}
                className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-label-sm text-on-primary hover:bg-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                Accept
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
