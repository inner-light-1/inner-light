// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Inner Light

import type { Metadata } from "next";

import { BlogIndexView } from "@/features/blog/BlogIndexView";
import { listBlogMeta } from "@/features/blog/posts";
import { pageMetadata } from "@/lib/seo/pageMetadata";

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: "Astrology & Panchang Blog",
    description:
      "Dated Inner Light articles on 2027 Mercury retrograde, festival muhurat by city, Panchang, eclipses and birth-chart tools.",
    canonical: "/blog",
  });
}

export default function BlogIndexPage() {
  return <BlogIndexView posts={listBlogMeta()} />;
}
