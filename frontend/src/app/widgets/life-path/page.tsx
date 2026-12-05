// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";

import { LifePathWidget } from "@/features/widgets/LifePathWidget";
import { pageMetadata } from "@/lib/seo/pageMetadata";


export function generateMetadata(): Metadata {
  return pageMetadata({
    title: "Embeddable Life Path Number Widget",
    description:
      "A free iframe Life Path (Bhagyank) calculator that runs in the visitor’s browser from a birth date — for numerology blogs and sites that want an interactive embed without a backend.",
    canonical: "/widgets/life-path",
    noindex: true,
  });
}

export default function LifePathWidgetPage() {
  return <LifePathWidget />;
}
