// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useState } from "react";

import { ogPortraitUrl } from "@/lib/seo/ogUrls";
import { site } from "@/shared/config/site";

type ShareResultButtonProps = {
  title: string;
  subtitle?: string;
  /** Absolute or site-relative page URL to include in the share payload. */
  pageUrl: string;
  text?: string;
};

/**
 * Share sheet for calculator results. Prefers navigator.share with the
 * portrait OG URL (1000×1500); falls back to copying the page URL.
 */
export function ShareResultButton({
  title,
  subtitle,
  pageUrl,
  text,
}: ShareResultButtonProps) {
  const [copied, setCopied] = useState(false);
  const imageUrl = ogPortraitUrl(title, subtitle ?? site.description.slice(0, 100));

  async function onShare() {
    const shareText = text ?? `${title} — ${site.name}`;
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({
          title,
          text: `${shareText}\n${imageUrl}`,
          url: pageUrl,
        });
        return;
      } catch {
        // dismissed or unsupported payload
      }
    }
    try {
      await navigator.clipboard.writeText(`${shareText}\n${pageUrl}\n${imageUrl}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={onShare}
        className="inline-flex items-center justify-center border border-outline-variant bg-surface-container-lowest px-4 py-2 text-label-sm text-on-surface hover:border-primary hover:bg-surface-container-low"
      >
        Share my result
      </button>
      {copied ? (
        <span role="status" className="text-body-sm text-on-surface-variant">
          Copied link
        </span>
      ) : null}
    </div>
  );
}
