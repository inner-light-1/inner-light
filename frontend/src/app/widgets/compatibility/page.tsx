// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";

import { CompatibilityWidget } from "@/features/widgets/CompatibilityWidget";
import {
  compatibilityWidgetPreview,
  parseCompatibilityWidgetSigns,
} from "@/features/widgets/compatibilityPreview";
import { pageMetadata } from "@/lib/seo/pageMetadata";


export function generateMetadata(): Metadata {
  return pageMetadata({
    title: "Embeddable Zodiac Compatibility Widget",
    description:
      "A free iframe widget that previews sun-sign love compatibility for two signs, aimed at relationship and astrology sites that want a quick embed without a full page load.",
    canonical: "/widgets/compatibility",
    noindex: true,
  });
}

export default function CompatibilityWidgetPage() {
  const { a, b } = parseCompatibilityWidgetSigns(undefined, undefined);
  const { preview, href } = compatibilityWidgetPreview(a, b);
  return <CompatibilityWidget a={a} b={b} preview={preview} href={href} />;
}
