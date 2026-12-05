// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/pageMetadata";

import { CompatibilityIndexView } from "@/features/daily/CompatibilityIndexView";

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: "Love Compatibility",
    description:
      "Seventy-eight sun-sign love pairings. For a comparison from two birth times, use synastry.",
    canonical: "/astrology/compatibility",
  });
}

export default function CompatibilityIndexPage() {
  return <CompatibilityIndexView />;
}
