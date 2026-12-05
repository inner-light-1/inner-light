// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";

import { TrustPageView } from "@/features/marketing/components/TrustPageView";
import {
  DISCLAIMER_DESCRIPTION,
  DISCLAIMER_PARAGRAPHS,
  DISCLAIMER_TITLE,
} from "@/features/marketing/trust";
import { pageMetadata } from "@/lib/seo/pageMetadata";

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: DISCLAIMER_TITLE,
    description: DISCLAIMER_DESCRIPTION,
    canonical: "/disclaimer",
  });
}

export default function DisclaimerPage() {
  return <TrustPageView title={DISCLAIMER_TITLE} paragraphs={DISCLAIMER_PARAGRAPHS} />;
}
