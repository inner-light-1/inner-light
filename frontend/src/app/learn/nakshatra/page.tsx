// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";

import { NakshatraIndexView } from "@/features/learn/nakshatra/NakshatraIndexView";
import { pageMetadata } from "@/lib/seo/pageMetadata";

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: "Nakshatra directory",
    description:
      "Directory of the 27 Vedic lunar mansions: Vimshottari lord, the sign or signs each Nakshatra spans, and its four padas.",
    canonical: "/learn/nakshatra",
  });
}

export default function NakshatraIndexPage() {
  return <NakshatraIndexView />;
}
