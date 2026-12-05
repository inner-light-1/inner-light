// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { usePathname } from "next/navigation";

import { AnalyticsConsent } from "@/features/marketing/components/AnalyticsConsent";
import { AdsenseConsent } from "@/features/marketing/components/AdsenseConsent";
import { NewsletterSlideIn } from "@/features/marketing/components/NewsletterSlideIn";
import { SiteFooter } from "@/features/marketing/components/SiteFooter";

/**
 * Hide footer + consent on every /widgets/* embed route.
 * The showcase at /widgets keeps normal site chrome.
 */
function isWidgetEmbedPath(pathname: string): boolean {
  return pathname.startsWith("/widgets/");
}

export function ConditionalSiteExtras() {
  const pathname = usePathname();
  if (isWidgetEmbedPath(pathname)) return null;
  return (
    <>
      <AdsenseConsent />
      <SiteFooter />
      <AnalyticsConsent />
      <NewsletterSlideIn />
    </>
  );
}
