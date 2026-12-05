// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useEffect } from "react";

import { useBrowserSearch, browserSearchParams } from "@/features/panchang/lib/useBrowserSearch";

/**
 * ?date= city URLs are not separately SSG'd; keep them out of the index so the
 * undated "today" canonical stays the only indexed URL (SEO / cannibalization).
 */
export function AlmanacDateNoIndex() {
  const search = useBrowserSearch();
  const hasDate = Boolean(browserSearchParams(search).get("date")?.trim());

  useEffect(() => {
    if (!hasDate) return;
    let meta = document.querySelector('meta[name="robots"]');
    const created = !meta;
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "robots");
      document.head.appendChild(meta);
    }
    const prev = meta.getAttribute("content");
    meta.setAttribute("content", "noindex, follow");
    return () => {
      if (created) meta?.remove();
      else if (prev != null) meta?.setAttribute("content", prev);
      else meta?.removeAttribute("content");
    };
  }, [hasDate]);

  return null;
}
