// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/pageMetadata";

import { CompatibilityIndexView } from "@/features/daily/CompatibilityIndexView";

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: "Love Compatibility by Sun Sign",
    description:
      "Compare 78 sun-sign love pairings, including Aries–Leo and Libra–Pisces. For two birth times and places, use the synastry chart instead.",
    canonical: "/astrology/compatibility",
  });
}

export default function CompatibilityIndexPage() {
  return <CompatibilityIndexView />;
}
