// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/pageMetadata";

import { LegalDocumentView } from "@/features/legal/LegalDocumentView";
import {
  TERMS_DESCRIPTION,
  TERMS_INTRO,
  TERMS_LAST_UPDATED,
  TERMS_SECTIONS,
  TERMS_TITLE,
} from "@/features/legal/terms";

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: TERMS_TITLE,
    description: TERMS_DESCRIPTION,
    canonical: "/terms-of-service",
  });
}

export default function TermsOfServicePage() {
  return (
    <LegalDocumentView
      title={TERMS_TITLE}
      description={TERMS_DESCRIPTION}
      lastUpdated={TERMS_LAST_UPDATED}
      intro={TERMS_INTRO}
      sections={TERMS_SECTIONS}
    />
  );
}
