// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/pageMetadata";

import { LegalDocumentView } from "@/features/legal/LegalDocumentView";
import {
  DATA_USAGE_DESCRIPTION,
  DATA_USAGE_INTRO,
  DATA_USAGE_LAST_UPDATED,
  DATA_USAGE_SECTIONS,
  DATA_USAGE_TITLE,
} from "@/features/legal/dataUsage";

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: DATA_USAGE_TITLE,
    description: DATA_USAGE_DESCRIPTION,
    canonical: "/data-usage",
  });
}

export default function DataUsagePage() {
  return (
    <LegalDocumentView
      title={DATA_USAGE_TITLE}
      description={DATA_USAGE_DESCRIPTION}
      lastUpdated={DATA_USAGE_LAST_UPDATED}
      intro={DATA_USAGE_INTRO}
      sections={DATA_USAGE_SECTIONS}
    />
  );
}
