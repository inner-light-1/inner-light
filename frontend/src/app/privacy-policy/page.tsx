// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/pageMetadata";

import { LegalDocumentView } from "@/features/legal/LegalDocumentView";
import {
  PRIVACY_DESCRIPTION,
  PRIVACY_INTRO,
  PRIVACY_LAST_UPDATED,
  PRIVACY_SECTIONS,
  PRIVACY_TITLE,
} from "@/features/legal/privacy";

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: PRIVACY_TITLE,
    description: PRIVACY_DESCRIPTION,
    canonical: "/privacy-policy",
  });
}

export default function PrivacyPolicyPage() {
  return (
    <LegalDocumentView
      title={PRIVACY_TITLE}
      description={PRIVACY_DESCRIPTION}
      lastUpdated={PRIVACY_LAST_UPDATED}
      intro={PRIVACY_INTRO}
      sections={PRIVACY_SECTIONS}
    />
  );
}
