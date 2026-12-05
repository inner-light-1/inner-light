// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";

import { FestivalHub } from "@/features/guides/components/FestivalHub";
import { pageMetadata } from "@/lib/seo/pageMetadata";

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: "Festival guides",
    description:
      "Confirmed tithi-based dates for Diwali, Karwa Chauth, and the Ekadashis, plus the Moon's position at sunset for Eid al-Fitr — official Eid dates are announced locally.",
    canonical: "/festivals",
  });
}

export default function FestivalsPage() {
  return <FestivalHub />;
}
