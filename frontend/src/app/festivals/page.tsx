// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";

import { FestivalHub } from "@/features/guides/components/FestivalHub";
import { pageMetadata } from "@/lib/seo/pageMetadata";

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: "Festival guides 2026–2027",
    description:
      "Hindu festival dates and city muhurat for 2026 and 2027, including Navratri, Diwali, Basant Panchami and Akshaya Tritiya. Eid dates stay local moon-sighting calls.",
    canonical: "/festivals",
  });
}

export default function FestivalsPage() {
  return <FestivalHub />;
}
