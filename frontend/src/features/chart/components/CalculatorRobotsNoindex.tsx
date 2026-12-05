// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

"use client";

import { useEffect } from "react";

import {
  hasBirthChartQuery,
} from "@/features/chart/lib/parseBirthChartSearch";
import { readBirthChartQuery } from "@/features/chart/hooks/useBirthChartUrlDefaults";

/** Sets `<meta name="robots" content="noindex, follow">` when the URL carries a share query. */
export function applyNoindexForQuery(doc: Document, search: string): void {
  if (!hasBirthChartQuery(readBirthChartQuery(search))) return;
  let meta = doc.head.querySelector<HTMLMetaElement>('meta[name="robots"]');
  if (!meta) {
    meta = doc.createElement("meta");
    meta.name = "robots";
    doc.head.appendChild(meta);
  }
  meta.content = "noindex, follow";
}

/**
 * Static export cannot read `searchParams` in `generateMetadata`, so the clean
 * calculator URL is indexed in HTML and share/query URLs are noindexed here.
 */
export function CalculatorRobotsNoindex() {
  useEffect(() => {
    applyNoindexForQuery(document, window.location.search);
  }, []);
  return null;
}
