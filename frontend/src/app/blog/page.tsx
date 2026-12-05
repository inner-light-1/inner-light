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
      "Dated articles on astrology, panchang, and festival timing from Inner Light — separate from the evergreen guides.",
    canonical: "/blog",
  });
}

export default function BlogIndexPage() {
  return <BlogIndexView posts={listBlogMeta()} />;
}
