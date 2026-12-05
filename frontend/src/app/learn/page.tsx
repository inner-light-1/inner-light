// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/pageMetadata";

import { LearnIndex } from "@/features/learn/components/LearnIndex";

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: "A place to keep reading — Astrology & Numerology Guides",
    description:
      "Evergreen guides to Kundli, Lagna, Nakshatra, Panchang, natal charts, synastry, and numerology — written to be read beside the calculations on Inner Light.",
    canonical: "/learn",
  });
}

export default function LearnPage() {
  return <LearnIndex />;
}
